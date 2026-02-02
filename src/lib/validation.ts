import { z } from 'zod'

export const ProjectCreateSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(200),
  brandName: z.string().min(1, 'Brand name is required').max(200),
  brandCategory: z.string().min(1, 'Brand category is required'),
  productTypes: z.array(z.string()).min(1, 'At least one product type is required'),
  priceRangeMin: z.number().int().positive().optional().nullable(),
  priceRangeMax: z.number().int().positive().optional().nullable(),
  priceRangeTier: z.string().optional().nullable(),
  distributionPref: z.string().min(1, 'Distribution preference is required'),
  geography: z.array(z.string()).min(1, 'At least one geography is required'),
  keywords: z.array(z.string()).optional().nullable(),
  constraints: z.string().optional().nullable(),
  excludeList: z.array(z.string()).optional().nullable(),
})

export const ProjectUpdateSchema = ProjectCreateSchema.partial().extend({
  status: z.enum(['draft', 'intake_complete', 'generating', 'scoring', 'scored', 'archived']).optional(),
  feedbackRating: z.number().int().min(1).max(5).optional().nullable(),
  feedbackNotes: z.string().optional().nullable(),
})

export const CandidateCreateSchema = z.object({
  name: z.string().min(1, 'Company name is required').max(200),
  website: z.string().url().optional().nullable().or(z.literal('')),
  description: z.string().max(500).optional().nullable(),
  location: z.string().max(100).optional().nullable(),
  roughSize: z.enum(['Startup', 'Small', 'Mid-size', 'Large', 'Enterprise']).optional().nullable(),
  provenance: z.enum(['generated', 'uploaded', 'manual']).default('manual'),
  sourceNotes: z.string().optional().nullable(),
  evidenceUrls: z.array(z.string().url()).optional().nullable(),
})

export const CandidateUpdateSchema = CandidateCreateSchema.partial().extend({
  isMisfit: z.boolean().optional(),
  misfitReason: z.string().optional().nullable(),
  status: z.enum(['pending', 'scored', 'disqualified', 'shortlisted']).optional(),
})

export const CSVCandidateRowSchema = z.object({
  name: z.string().min(1),
  website: z.string().optional(),
  notes: z.string().optional(),
})

export type ProjectCreate = z.infer<typeof ProjectCreateSchema>
export type ProjectUpdate = z.infer<typeof ProjectUpdateSchema>
export type CandidateCreate = z.infer<typeof CandidateCreateSchema>
export type CandidateUpdate = z.infer<typeof CandidateUpdateSchema>

// Options for form dropdowns
export const BRAND_CATEGORIES = [
  'Entertainment',
  'Sports',
  'Fashion',
  'Outdoor Lifestyle',
  'Food & Beverage',
  'Automotive',
  'Technology',
  'Home & Garden',
  'Health & Wellness',
  'Toys & Games',
  'Art & Design',
  'Music',
  'Publishing',
  'Corporate/Business',
  'Other',
]

export const PRODUCT_TYPES = [
  'Apparel',
  'Footwear',
  'Accessories',
  'Home Goods',
  'Drinkware',
  'Coolers',
  'Outdoor Equipment',
  'Furniture',
  'Bedding',
  'Kitchen',
  'Electronics',
  'Toys',
  'Games',
  'Sporting Goods',
  'Pet Products',
  'Stationery',
  'Health & Beauty',
  'Food Products',
  'Beverages',
  'Other',
]

export const PRICE_TIERS = [
  'Value',
  'Mid-Market',
  'Premium',
  'Luxury',
]

export const DISTRIBUTION_PREFS = [
  'Mass Retail',
  'Specialty Retail',
  'Boutique',
  'DTC (Direct to Consumer)',
  'Mixed',
]

export const GEOGRAPHIES = [
  'US',
  'Canada',
  'North America',
  'Europe',
  'UK',
  'Asia',
  'Latin America',
  'Global',
]
