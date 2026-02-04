import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { z } from 'zod'
import { withRetry } from './retry'
import { db } from '../db'

type LLMProvider = 'openai' | 'anthropic' | 'gemini'

interface LLMConfig {
  provider: LLMProvider
  model: string
  apiKey: string
}

interface GenerateOptions {
  temperature?: number
  maxTokens?: number
  maxRetries?: number
}

interface GenerateResult<T> {
  data: T
  tokens: { input: number; output: number; total: number }
}

function getConfig(): LLMConfig {
  const provider = (process.env.LLM_PROVIDER || 'openai') as LLMProvider

  if (provider === 'anthropic') {
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY not set')
    }
    return {
      provider: 'anthropic',
      model: process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022',
      apiKey,
    }
  }

  if (provider === 'gemini') {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY not set')
    }
    return {
      provider: 'gemini',
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
      apiKey,
    }
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY not set')
  }
  return {
    provider: 'openai',
    model: process.env.OPENAI_MODEL || 'gpt-4-turbo',
    apiKey,
  }
}

async function generateWithOpenAI<T>(
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodSchema<T>,
  config: LLMConfig,
  options: GenerateOptions
): Promise<GenerateResult<T>> {
  const openai = new OpenAI({ apiKey: config.apiKey })

  const response = await openai.chat.completions.create({
    model: config.model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 4000,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0]?.message?.content
  if (!content) {
    throw new Error('No content in OpenAI response')
  }

  const parsed = JSON.parse(content)
  const validated = schema.parse(parsed)

  return {
    data: validated,
    tokens: {
      input: response.usage?.prompt_tokens ?? 0,
      output: response.usage?.completion_tokens ?? 0,
      total: response.usage?.total_tokens ?? 0,
    },
  }
}

async function generateWithAnthropic<T>(
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodSchema<T>,
  config: LLMConfig,
  options: GenerateOptions
): Promise<GenerateResult<T>> {
  const anthropic = new Anthropic({ apiKey: config.apiKey })

  const response = await anthropic.messages.create({
    model: config.model,
    max_tokens: options.maxTokens ?? 4000,
    system: systemPrompt + '\n\nYou must respond with valid JSON only, no other text.',
    messages: [
      { role: 'user', content: userPrompt },
    ],
  })

  const textBlock = response.content.find(block => block.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text content in Anthropic response')
  }

  // Extract JSON from response (handle potential markdown code blocks)
  let jsonContent = textBlock.text.trim()
  if (jsonContent.startsWith('```json')) {
    jsonContent = jsonContent.slice(7)
  } else if (jsonContent.startsWith('```')) {
    jsonContent = jsonContent.slice(3)
  }
  if (jsonContent.endsWith('```')) {
    jsonContent = jsonContent.slice(0, -3)
  }
  jsonContent = jsonContent.trim()

  const parsed = JSON.parse(jsonContent)
  const validated = schema.parse(parsed)

  return {
    data: validated,
    tokens: {
      input: response.usage.input_tokens,
      output: response.usage.output_tokens,
      total: response.usage.input_tokens + response.usage.output_tokens,
    },
  }
}

async function generateWithGemini<T>(
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodSchema<T>,
  config: LLMConfig,
  options: GenerateOptions
): Promise<GenerateResult<T>> {
  const genAI = new GoogleGenerativeAI(config.apiKey)
  const model = genAI.getGenerativeModel({
    model: config.model,
    generationConfig: {
      temperature: options.temperature ?? 0.7,
      maxOutputTokens: options.maxTokens ?? 4000,
      responseMimeType: 'application/json',
    },
  })

  const prompt = `${systemPrompt}\n\nYou must respond with valid JSON only.\n\n${userPrompt}`
  const result = await model.generateContent(prompt)
  const response = result.response
  const content = response.text()

  if (!content) {
    throw new Error('No content in Gemini response')
  }

  // Extract JSON from response (handle potential markdown code blocks)
  let jsonContent = content.trim()
  if (jsonContent.startsWith('```json')) {
    jsonContent = jsonContent.slice(7)
  } else if (jsonContent.startsWith('```')) {
    jsonContent = jsonContent.slice(3)
  }
  if (jsonContent.endsWith('```')) {
    jsonContent = jsonContent.slice(0, -3)
  }
  jsonContent = jsonContent.trim()

  const parsed = JSON.parse(jsonContent)
  const validated = schema.parse(parsed)

  const usageMetadata = response.usageMetadata
  return {
    data: validated,
    tokens: {
      input: usageMetadata?.promptTokenCount ?? 0,
      output: usageMetadata?.candidatesTokenCount ?? 0,
      total: usageMetadata?.totalTokenCount ?? 0,
    },
  }
}

export async function generateStructured<T>(
  promptName: string,
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodSchema<T>,
  options: GenerateOptions = {},
  projectId?: string
): Promise<GenerateResult<T>> {
  const config = getConfig()
  const startTime = Date.now()

  try {
    const result = await withRetry(
      async () => {
        if (config.provider === 'anthropic') {
          return generateWithAnthropic(systemPrompt, userPrompt, schema, config, options)
        }
        if (config.provider === 'gemini') {
          return generateWithGemini(systemPrompt, userPrompt, schema, config, options)
        }
        return generateWithOpenAI(systemPrompt, userPrompt, schema, config, options)
      },
      { maxRetries: options.maxRetries ?? 3 }
    )

    // Log successful run
    await db.modelRunLog.create({
      data: {
        projectId,
        promptName,
        modelProvider: config.provider,
        modelId: config.model,
        success: true,
        inputTokens: result.tokens.input,
        outputTokens: result.tokens.output,
        totalTokens: result.tokens.total,
        durationMs: Date.now() - startTime,
      },
    })

    return result
  } catch (error) {
    // Log failed run
    await db.modelRunLog.create({
      data: {
        projectId,
        promptName,
        modelProvider: config.provider,
        modelId: config.model,
        success: false,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        durationMs: Date.now() - startTime,
      },
    })

    throw error
  }
}

export function getLLMConfig() {
  return getConfig()
}
