import { NextRequest, NextResponse } from 'next/server'

interface CropInput {
  soilType: string
  pH: number
  temperature: number
  rainfall: number
  waterAvailability: string
  region: string
}

interface CropRecommendation {
  cropName: string
  suitabilityScore: number
  reasoning: string[]
  expectedYield: string
  profitability: string
  riskLevel: string
}

// Comprehensive crop database with detailed requirements
const CROP_REQUIREMENTS: Record<string, any> = {
  'Rice': {
    soilTypes: ['clay', 'loamy', 'silty'],
    pHRange: [5.5, 7.0],
    tempRange: [20, 35],
    rainfallRange: [150, 300],
    waterNeeds: 'high',
    regions: ['Tamil Nadu', 'Andhra Pradesh', 'West Bengal', 'Punjab', 'Haryana'],
    yield: '30-40 quintals/acre',
    profitability: 'High'
  },
  'Wheat': {
    soilTypes: ['loamy', 'clay'],
    pHRange: [6.0, 7.5],
    tempRange: [12, 25],
    rainfallRange: [50, 100],
    waterNeeds: 'moderate',
    regions: ['Punjab', 'Haryana', 'Uttar Pradesh', 'Madhya Pradesh'],
    yield: '20-25 quintals/acre',
    profitability: 'Medium'
  },
  'Cotton': {
    soilTypes: ['black', 'loamy', 'clay'],
    pHRange: [6.0, 8.0],
    tempRange: [21, 35],
    rainfallRange: [50, 120],
    waterNeeds: 'moderate',
    regions: ['Gujarat', 'Maharashtra', 'Telangana', 'Andhra Pradesh', 'Tamil Nadu'],
    yield: '8-12 quintals/acre',
    profitability: 'High'
  },
  'Sugarcane': {
    soilTypes: ['loamy', 'clay', 'red'],
    pHRange: [6.0, 7.5],
    tempRange: [20, 35],
    rainfallRange: [100, 200],
    waterNeeds: 'high',
    regions: ['Uttar Pradesh', 'Maharashtra', 'Karnataka', 'Tamil Nadu'],
    yield: '300-400 quintals/acre',
    profitability: 'Very High'
  },
  'Maize': {
    soilTypes: ['loamy', 'sandy', 'clay'],
    pHRange: [5.5, 7.5],
    tempRange: [18, 32],
    rainfallRange: [60, 120],
    waterNeeds: 'moderate',
    regions: ['Karnataka', 'Madhya Pradesh', 'Bihar', 'Andhra Pradesh', 'Tamil Nadu'],
    yield: '25-30 quintals/acre',
    profitability: 'Medium'
  },
  'Groundnut': {
    soilTypes: ['sandy', 'loamy', 'red'],
    pHRange: [6.0, 7.0],
    tempRange: [20, 30],
    rainfallRange: [50, 100],
    waterNeeds: 'low',
    regions: ['Gujarat', 'Andhra Pradesh', 'Tamil Nadu', 'Karnataka', 'Rajasthan'],
    yield: '10-15 quintals/acre',
    profitability: 'High'
  },
  'Soybean': {
    soilTypes: ['loamy', 'black', 'red'],
    pHRange: [6.0, 7.5],
    tempRange: [20, 30],
    rainfallRange: [60, 120],
    waterNeeds: 'moderate',
    regions: ['Madhya Pradesh', 'Maharashtra', 'Rajasthan', 'Karnataka'],
    yield: '12-18 quintals/acre',
    profitability: 'High'
  },
  'Tomato': {
    soilTypes: ['loamy', 'sandy', 'red'],
    pHRange: [6.0, 7.0],
    tempRange: [18, 30],
    rainfallRange: [60, 100],
    waterNeeds: 'moderate',
    regions: ['Karnataka', 'Maharashtra', 'Andhra Pradesh', 'Tamil Nadu', 'Madhya Pradesh'],
    yield: '200-300 quintals/acre',
    profitability: 'Very High'
  },
  'Onion': {
    soilTypes: ['loamy', 'sandy', 'clay'],
    pHRange: [6.0, 7.5],
    tempRange: [15, 30],
    rainfallRange: [40, 80],
    waterNeeds: 'moderate',
    regions: ['Maharashtra', 'Karnataka', 'Gujarat', 'Bihar', 'Tamil Nadu'],
    yield: '100-150 quintals/acre',
    profitability: 'High'
  },
  'Potato': {
    soilTypes: ['loamy', 'sandy'],
    pHRange: [5.0, 6.5],
    tempRange: [15, 25],
    rainfallRange: [50, 100],
    waterNeeds: 'moderate',
    regions: ['Uttar Pradesh', 'West Bengal', 'Bihar', 'Punjab', 'Gujarat'],
    yield: '120-180 quintals/acre',
    profitability: 'High'
  },
  'Chilli': {
    soilTypes: ['loamy', 'sandy', 'red'],
    pHRange: [6.0, 7.5],
    tempRange: [20, 30],
    rainfallRange: [60, 120],
    waterNeeds: 'moderate',
    regions: ['Andhra Pradesh', 'Karnataka', 'Maharashtra', 'Tamil Nadu'],
    yield: '25-35 quintals/acre',
    profitability: 'Very High'
  },
  'Turmeric': {
    soilTypes: ['loamy', 'clay', 'red'],
    pHRange: [5.5, 7.5],
    tempRange: [20, 35],
    rainfallRange: [150, 250],
    waterNeeds: 'high',
    regions: ['Andhra Pradesh', 'Tamil Nadu', 'Maharashtra', 'Karnataka'],
    yield: '180-220 quintals/acre',
    profitability: 'Very High'
  },
  'Banana': {
    soilTypes: ['loamy', 'clay', 'alluvial'],
    pHRange: [6.0, 7.5],
    tempRange: [15, 35],
    rainfallRange: [100, 200],
    waterNeeds: 'high',
    regions: ['Tamil Nadu', 'Maharashtra', 'Gujarat', 'Andhra Pradesh', 'Karnataka'],
    yield: '250-400 quintals/acre',
    profitability: 'Very High'
  }
}

function calculateSuitability(crop: any, input: CropInput): number {
  let score = 0
  let maxScore = 0

  // Soil type match (20 points)
  maxScore += 20
  if (crop.soilTypes.some((soil: string) => 
    soil.toLowerCase() === input.soilType.toLowerCase())) {
    score += 20
  } else if (crop.soilTypes.length > 0) {
    score += 5 // Partial credit
  }

  // pH range (20 points)
  maxScore += 20
  const [minPH, maxPH] = crop.pHRange
  if (input.pH >= minPH && input.pH <= maxPH) {
    score += 20
  } else {
    const deviation = Math.min(
      Math.abs(input.pH - minPH),
      Math.abs(input.pH - maxPH)
    )
    score += Math.max(0, 20 - (deviation * 5))
  }

  // Temperature range (20 points)
  maxScore += 20
  const [minTemp, maxTemp] = crop.tempRange
  if (input.temperature >= minTemp && input.temperature <= maxTemp) {
    score += 20
  } else {
    const deviation = Math.min(
      Math.abs(input.temperature - minTemp),
      Math.abs(input.temperature - maxTemp)
    )
    score += Math.max(0, 20 - (deviation * 2))
  }

  // Rainfall (20 points)
  maxScore += 20
  const [minRain, maxRain] = crop.rainfallRange
  if (input.rainfall >= minRain && input.rainfall <= maxRain) {
    score += 20
  } else {
    const deviation = Math.min(
      Math.abs(input.rainfall - minRain),
      Math.abs(input.rainfall - maxRain)
    )
    score += Math.max(0, 20 - (deviation / 10))
  }

  // Water availability (10 points)
  maxScore += 10
  const waterMatch: Record<string, string[]> = {
    'good': ['high', 'moderate'],
    'moderate': ['moderate', 'low', 'high'],
    'poor': ['low']
  }
  if (waterMatch[input.waterAvailability.toLowerCase()]?.includes(crop.waterNeeds)) {
    score += 10
  } else {
    score += 3
  }

  // Regional suitability (10 points)
  maxScore += 10
  if (crop.regions.some((region: string) => 
    region.toLowerCase().includes(input.region.toLowerCase()) ||
    input.region.toLowerCase().includes(region.toLowerCase()))) {
    score += 10
  } else {
    score += 5 // Neutral for other regions
  }

  return (score / maxScore) * 100
}

function generateReasoning(crop: any, input: CropInput, score: number): string[] {
  const reasoning: string[] = []

  // Soil analysis
  if (crop.soilTypes.some((soil: string) => 
    soil.toLowerCase() === input.soilType.toLowerCase())) {
    reasoning.push(`✓ Excellent soil match: ${input.soilType} soil is ideal for this crop`)
  } else {
    reasoning.push(`⚠ Soil consideration: Prefers ${crop.soilTypes.join(', ')} soil, you have ${input.soilType}`)
  }

  // pH analysis
  const [minPH, maxPH] = crop.pHRange
  if (input.pH >= minPH && input.pH <= maxPH) {
    reasoning.push(`✓ Perfect pH level: ${input.pH} is within optimal range (${minPH}-${maxPH})`)
  } else if (input.pH < minPH) {
    reasoning.push(`⚠ pH is slightly acidic (${input.pH}). Consider liming to reach ${minPH}-${maxPH}`)
  } else {
    reasoning.push(`⚠ pH is slightly alkaline (${input.pH}). Optimal range is ${minPH}-${maxPH}`)
  }

  // Temperature analysis
  const [minTemp, maxTemp] = crop.tempRange
  if (input.temperature >= minTemp && input.temperature <= maxTemp) {
    reasoning.push(`✓ Ideal temperature: ${input.temperature}°C is perfect for cultivation`)
  } else if (input.temperature < minTemp) {
    reasoning.push(`⚠ Temperature (${input.temperature}°C) is below optimal (${minTemp}-${maxTemp}°C). Consider season adjustment`)
  } else {
    reasoning.push(`⚠ Temperature (${input.temperature}°C) is above optimal (${minTemp}-${maxTemp}°C). Ensure adequate water`)
  }

  // Rainfall analysis
  const [minRain, maxRain] = crop.rainfallRange
  if (input.rainfall >= minRain && input.rainfall <= maxRain) {
    reasoning.push(`✓ Rainfall is adequate: ${input.rainfall}mm meets requirements (${minRain}-${maxRain}mm)`)
  } else if (input.rainfall < minRain) {
    reasoning.push(`⚠ Rainfall (${input.rainfall}mm) is low. Supplemental irrigation recommended`)
  } else {
    reasoning.push(`⚠ High rainfall (${input.rainfall}mm). Ensure proper drainage`)
  }

  // Water availability
  if (input.waterAvailability.toLowerCase() === 'good') {
    reasoning.push(`✓ Excellent water availability supports healthy growth`)
  } else if (input.waterAvailability.toLowerCase() === 'moderate') {
    reasoning.push(`◐ Moderate water availability. Efficient irrigation systems recommended`)
  } else {
    reasoning.push(`⚠ Limited water availability. Consider drought-resistant practices`)
  }

  // Regional advantage
  if (crop.regions.some((region: string) => 
    region.toLowerCase().includes(input.region.toLowerCase()))) {
    reasoning.push(`✓ ${input.region} is a prime region for this crop - local expertise available`)
  } else {
    reasoning.push(`◐ Crop can be cultivated in ${input.region} with proper management`)
  }

  // Overall assessment
  if (score >= 80) {
    reasoning.push(`🌟 Highly recommended: Excellent conditions for maximum yield`)
  } else if (score >= 60) {
    reasoning.push(`✓ Good choice: Suitable conditions with minor adjustments needed`)
  } else if (score >= 40) {
    reasoning.push(`◐ Moderate suitability: Success requires careful management`)
  } else {
    reasoning.push(`⚠ Challenging conditions: Consider alternatives or significant improvements`)
  }

  return reasoning
}

function assessRisk(score: number, input: CropInput): string {
  if (score >= 80) return 'Low'
  if (score >= 60) return 'Medium'
  if (score >= 40) return 'Medium-High'
  return 'High'
}

export async function POST(request: NextRequest) {
  try {
    const input: CropInput = await request.json()

    // Validate input
    if (!input.soilType || !input.pH || !input.temperature || 
        !input.rainfall || !input.waterAvailability || !input.region) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Calculate suitability for all crops
    const recommendations: CropRecommendation[] = []

    for (const [cropName, cropData] of Object.entries(CROP_REQUIREMENTS)) {
      const score = calculateSuitability(cropData, input)
      const reasoning = generateReasoning(cropData, input, score)
      const risk = assessRisk(score, input)

      recommendations.push({
        cropName,
        suitabilityScore: parseFloat(score.toFixed(1)),
        reasoning,
        expectedYield: cropData.yield,
        profitability: cropData.profitability,
        riskLevel: risk
      })
    }

    // Sort by suitability score
    recommendations.sort((a, b) => b.suitabilityScore - a.suitabilityScore)

    // Return top recommendations
    return NextResponse.json({
      success: true,
      input,
      recommendations: recommendations.slice(0, 10), // Top 10
      allCrops: recommendations,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Crop recommendation error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to generate recommendations',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
