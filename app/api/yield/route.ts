import { NextResponse } from 'next/server'
import { getMongoClient } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET /api/yield - Fetch crop yield data
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const cropName = searchParams.get('crop')
    const userId = searchParams.get('userId')

    const db = await getMongoClient()
    
    if (!db) {
      return NextResponse.json({ 
        error: 'Database not available',
        fallback: true 
      }, { status: 503 })
    }

    const yieldCollection = db.collection('crop_yield_data')

    let query: any = {}
    if (cropName) query.cropName = cropName
    if (userId) query.userId = userId

    const yieldData = await yieldCollection.find(query).sort({ year: 1 }).toArray()
    
    if (yieldData.length === 0) {
      return NextResponse.json({ 
        error: 'No yield data found',
        fallback: true 
      }, { status: 404 })
    }

    return NextResponse.json(yieldData)
  } catch (error) {
    console.error('Error fetching yield data:', error)
    return NextResponse.json({ 
      error: 'Failed to fetch yield data',
      fallback: true 
    }, { status: 500 })
  }
}

// POST /api/yield - Add crop yield data from CSV
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, csvData, cropName } = body

    if (!userId || !csvData || !cropName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const db = await getMongoClient()
    
    if (!db) {
      return NextResponse.json({ error: 'Database not available' }, { status: 503 })
    }

    const yieldCollection = db.collection('crop_yield_data')

    // Parse CSV data - expecting format: year, yield, rainfall, temperature, costPerAcre
    const records = csvData.split('\n').filter((line: string) => line.trim())
    const processedData = []

    for (let i = 1; i < records.length; i++) { // Skip header
      const [year, yield_, rainfall, temperature, costPerAcre] = records[i].split(',').map((v: string) => v.trim())
      
      if (year && yield_) {
        processedData.push({
          userId,
          cropName,
          year: parseInt(year),
          yield: parseFloat(yield_),
          rainfall: parseFloat(rainfall) || 0,
          temperature: parseFloat(temperature) || 0,
          costPerAcre: parseFloat(costPerAcre) || 0,
          createdAt: new Date(),
          updatedAt: new Date()
        })
      }
    }

    if (processedData.length === 0) {
      return NextResponse.json({ error: 'No valid data to insert' }, { status: 400 })
    }

    // Delete existing data for this crop and user
    await yieldCollection.deleteMany({ userId, cropName })

    // Insert new data
    const result = await yieldCollection.insertMany(processedData)

    return NextResponse.json({ 
      message: 'Yield data imported successfully',
      recordsInserted: result.insertedCount,
      data: processedData
    }, { status: 201 })
  } catch (error) {
    console.error('Error adding yield data:', error)
    return NextResponse.json({ error: 'Failed to add yield data' }, { status: 500 })
  }
}

// PUT /api/yield - Update crop yield data
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { userId, cropName, year, yield: yieldValue, rainfall, temperature, costPerAcre } = body

    if (!userId || !cropName || !year) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const db = await getMongoClient()
    
    if (!db) {
      return NextResponse.json({ error: 'Database not available' }, { status: 503 })
    }

    const yieldCollection = db.collection('crop_yield_data')

    const updateData: any = { updatedAt: new Date() }
    if (yieldValue !== undefined) updateData.yield = yieldValue
    if (rainfall !== undefined) updateData.rainfall = rainfall
    if (temperature !== undefined) updateData.temperature = temperature
    if (costPerAcre !== undefined) updateData.costPerAcre = costPerAcre

    const result = await yieldCollection.updateOne(
      { userId, cropName, year },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 })
    }

    return NextResponse.json({ 
      message: 'Yield data updated successfully',
      modified: result.modifiedCount > 0 
    })
  } catch (error) {
    console.error('Error updating yield data:', error)
    return NextResponse.json({ error: 'Failed to update yield data' }, { status: 500 })
  }
}

// DELETE /api/yield - Delete crop yield data
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const cropName = searchParams.get('crop')

    if (!userId || !cropName) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 })
    }

    const db = await getMongoClient()
    
    if (!db) {
      return NextResponse.json({ error: 'Database not available' }, { status: 503 })
    }

    const yieldCollection = db.collection('crop_yield_data')

    const result = await yieldCollection.deleteMany({ userId, cropName })

    return NextResponse.json({ 
      message: 'Yield data deleted successfully',
      deletedCount: result.deletedCount 
    })
  } catch (error) {
    console.error('Error deleting yield data:', error)
    return NextResponse.json({ error: 'Failed to delete yield data' }, { status: 500 })
  }
}
