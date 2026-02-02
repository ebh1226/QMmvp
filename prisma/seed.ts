import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create a test user
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
    },
  })

  console.log('Created user:', user.email)

  // Create anchor scenario project
  const project = await prisma.project.upsert({
    where: {
      id: 'anchor-scenario-project',
    },
    update: {},
    create: {
      id: 'anchor-scenario-project',
      userId: user.id,
      name: 'Outdoor Brand Home Goods Search',
      brandName: 'TrailBlaze Outdoors',
      brandCategory: 'Outdoor Lifestyle',
      productTypes: JSON.stringify(['Drinkware', 'Coolers', 'Home Goods']),
      priceRangeTier: 'Premium',
      priceRangeMin: 4000, // $40 in cents
      priceRangeMax: 15000, // $150 in cents
      distributionPref: 'Specialty Retail',
      geography: JSON.stringify(['US', 'Canada']),
      keywords: JSON.stringify(['premium', 'outdoor adventure', 'sustainable']),
      constraints: 'No mass market retailers. Must align with premium brand positioning.',
      excludeList: JSON.stringify(['Walmart', 'Target', 'Amazon Basics']),
      status: 'intake_complete',
    },
  })

  console.log('Created anchor scenario project:', project.name)

  // Add some sample candidates
  const sampleCandidates = [
    {
      name: 'Stanley (PMI Worldwide)',
      website: 'https://www.stanley1913.com',
      description: 'Iconic drinkware brand known for rugged, durable products with strong outdoor heritage.',
      location: 'Seattle, WA',
      roughSize: 'Large',
      provenance: 'manual',
      sourceNotes: 'Well-known premium drinkware maker',
    },
    {
      name: 'Hydro Flask',
      website: 'https://www.hydroflask.com',
      description: 'Premium insulated drinkware and outdoor accessories brand.',
      location: 'Bend, OR',
      roughSize: 'Mid-size',
      provenance: 'manual',
      sourceNotes: 'Strong presence in specialty outdoor retail',
    },
    {
      name: 'Snow Peak',
      website: 'https://www.snowpeak.com',
      description: 'Japanese outdoor lifestyle brand with premium camping and home goods.',
      location: 'Portland, OR (US HQ)',
      roughSize: 'Mid-size',
      provenance: 'manual',
      sourceNotes: 'Premium positioning, strong licensing history in Asia',
    },
  ]

  for (const candidateData of sampleCandidates) {
    const candidate = await prisma.candidate.upsert({
      where: {
        projectId_name: {
          projectId: project.id,
          name: candidateData.name,
        },
      },
      update: {},
      create: {
        projectId: project.id,
        ...candidateData,
      },
    })
    console.log('Created candidate:', candidate.name)
  }

  console.log('Seed completed!')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
