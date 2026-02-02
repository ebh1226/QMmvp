'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageContainer } from '@/components/layout/page-container'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { MultiSelect } from '@/components/projects/multi-select'
import { ExcludeListInput } from '@/components/projects/exclude-list-input'
import {
  BRAND_CATEGORIES,
  PRODUCT_TYPES,
  PRICE_TIERS,
  DISTRIBUTION_PREFS,
  GEOGRAPHIES,
} from '@/lib/validation'

export default function NewProjectPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Form state
  const [name, setName] = useState('')
  const [brandName, setBrandName] = useState('')
  const [brandCategory, setBrandCategory] = useState('')
  const [productTypes, setProductTypes] = useState<string[]>([])
  const [priceRangeTier, setPriceRangeTier] = useState('')
  const [distributionPref, setDistributionPref] = useState('')
  const [geography, setGeography] = useState<string[]>([])
  const [keywords, setKeywords] = useState('')
  const [constraints, setConstraints] = useState('')
  const [excludeList, setExcludeList] = useState<string[]>([])

  // Calculate completeness
  const requiredFields = [name, brandName, brandCategory, productTypes.length > 0, distributionPref, geography.length > 0]
  const completedRequired = requiredFields.filter(Boolean).length
  const totalRequired = requiredFields.length
  const completenessPercent = Math.round((completedRequired / totalRequired) * 100)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          brandName,
          brandCategory,
          productTypes,
          priceRangeTier: priceRangeTier || null,
          distributionPref,
          geography,
          keywords: keywords.split(',').map(k => k.trim()).filter(Boolean),
          constraints: constraints || null,
          excludeList: excludeList.length > 0 ? excludeList : null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create project')
      }

      router.push(`/projects/${data.project.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageContainer
      title="New Project"
      description="Create a new licensing partner search project"
    >
      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Project Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  id="name"
                  label="Project Name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g., Outdoor Brand Home Goods Search"
                  required
                />

                <Input
                  id="brandName"
                  label="Brand Name"
                  value={brandName}
                  onChange={e => setBrandName(e.target.value)}
                  placeholder="e.g., TrailBlaze Outdoors"
                  required
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Brand Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select
                  id="brandCategory"
                  label="Brand Category"
                  value={brandCategory}
                  onChange={e => setBrandCategory(e.target.value)}
                  options={BRAND_CATEGORIES.map(c => ({ value: c, label: c }))}
                  placeholder="Select category..."
                  required
                />

                <MultiSelect
                  id="productTypes"
                  label="Product Types Sought"
                  options={PRODUCT_TYPES}
                  value={productTypes}
                  onChange={setProductTypes}
                  placeholder="Select product types..."
                />

                <Select
                  id="priceRangeTier"
                  label="Price Range Tier"
                  value={priceRangeTier}
                  onChange={e => setPriceRangeTier(e.target.value)}
                  options={PRICE_TIERS.map(t => ({ value: t, label: t }))}
                  placeholder="Select price tier..."
                />

                <Select
                  id="distributionPref"
                  label="Distribution Preference"
                  value={distributionPref}
                  onChange={e => setDistributionPref(e.target.value)}
                  options={DISTRIBUTION_PREFS.map(d => ({ value: d, label: d }))}
                  placeholder="Select distribution..."
                  required
                />

                <MultiSelect
                  id="geography"
                  label="Target Geography"
                  options={GEOGRAPHIES}
                  value={geography}
                  onChange={setGeography}
                  placeholder="Select regions..."
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Additional Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  id="keywords"
                  label="Brand Keywords (comma-separated)"
                  value={keywords}
                  onChange={e => setKeywords(e.target.value)}
                  placeholder="premium, sustainable, outdoor adventure"
                />

                <Textarea
                  id="constraints"
                  label="Constraints"
                  value={constraints}
                  onChange={e => setConstraints(e.target.value)}
                  placeholder="Any specific requirements or things to avoid..."
                  rows={3}
                />

                <ExcludeListInput
                  value={excludeList}
                  onChange={setExcludeList}
                />
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Completeness</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Required fields</span>
                    <span className="font-medium">{completenessPercent}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all"
                      style={{ width: `${completenessPercent}%` }}
                    />
                  </div>

                  {completenessPercent < 100 && (
                    <div className="text-xs text-gray-500 mt-2">
                      <p className="font-medium mb-1">Missing:</p>
                      <ul className="list-disc list-inside space-y-0.5">
                        {!name && <li>Project name</li>}
                        {!brandName && <li>Brand name</li>}
                        {!brandCategory && <li>Brand category</li>}
                        {productTypes.length === 0 && <li>Product types</li>}
                        {!distributionPref && <li>Distribution preference</li>}
                        {geography.length === 0 && <li>Target geography</li>}
                      </ul>
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-3">
                {error && (
                  <div className="w-full text-sm text-red-600 text-center">
                    {error}
                  </div>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  loading={loading}
                  disabled={completenessPercent < 100}
                >
                  Create Project
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </form>
    </PageContainer>
  )
}
