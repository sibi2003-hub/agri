import { NextResponse } from 'next/server'
import { getMongoClient } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET: Fetch farm data for a user
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    const db = await getMongoClient()
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    // Get the latest farm data for the user
    const farm = await db.collection('farms')
      .findOne(
        { userId },
        { sort: { createdAt: -1 } }
      )

    // Get farm history
    const farmHistory = await db.collection('farms')
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({
      success: true,
      farm: farm || null,
      history: farmHistory
    })

  } catch (error) {
    console.error('Get farm error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch farm data' },
      { status: 500 }
    )
  }
}

// POST: Create/Update farm data
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, location, acres, soilType, landMoisture, cropsGrown, fertilizer, notes, waterAvailability, season } = body

    if (!userId || !acres || !soilType) {
      return NextResponse.json(
        { error: 'User ID, acres, and soil type are required' },
        { status: 400 }
      )
    }

    const db = await getMongoClient()
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    const farmData = {
      userId,
      location: location || '',
      acres: parseFloat(acres),
      soilType,
      landMoisture: landMoisture || '',
      cropsGrown: cropsGrown || '',
      fertilizer: fertilizer || '',
      notes: notes || '',
      waterAvailability: waterAvailability || '',
      season: season || '',
      year: new Date().getFullYear(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    const result = await db.collection('farms').insertOne(farmData)

    return NextResponse.json({
      success: true,
      farm: { ...farmData, _id: result.insertedId }
    })

  } catch (error) {
    console.error('Create farm error:', error)
    return NextResponse.json(
      { error: 'Failed to save farm data' },
      { status: 500 }
    )
  }
}

// PUT: Update existing farm data
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { farmId, location, acres, soilType, landMoisture, cropsGrown, fertilizer, notes, waterAvailability, season } = body

    if (!farmId) {
      return NextResponse.json(
        { error: 'Farm ID is required' },
        { status: 400 }
      )
    }

    const db = await getMongoClient()
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    const updateData: any = {
      updatedAt: new Date().toISOString()
    }

    if (location !== undefined) updateData.location = location
    if (acres !== undefined) updateData.acres = parseFloat(acres)
    if (soilType) updateData.soilType = soilType
    if (landMoisture !== undefined) updateData.landMoisture = landMoisture
    if (cropsGrown !== undefined) updateData.cropsGrown = cropsGrown
    if (fertilizer !== undefined) updateData.fertilizer = fertilizer
    if (notes !== undefined) updateData.notes = notes
    if (waterAvailability !== undefined) updateData.waterAvailability = waterAvailability
    if (season !== undefined) updateData.season = season

    const result = await db.collection('farms').updateOne(
      { _id: new ObjectId(farmId) },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Farm not found' },
        { status: 404 }
      )
    }

    const updatedFarm = await db.collection('farms').findOne({
      _id: new ObjectId(farmId)
    })

    return NextResponse.json({
      success: true,
      farm: updatedFarm
    })

  } catch (error) {
    console.error('Update farm error:', error)
    return NextResponse.json(
      { error: 'Failed to update farm data' },
      { status: 500 }
    )
  }
}

// DELETE: Delete farm data
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const farmId = searchParams.get('farmId')

    if (!farmId) {
      return NextResponse.json(
        { error: 'Farm ID is required' },
        { status: 400 }
      )
    }

    const db = await getMongoClient()
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    const result = await db.collection('farms').deleteOne({
      _id: new ObjectId(farmId)
    })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Farm not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Farm deleted successfully'
    })

  } catch (error) {
    console.error('Delete farm error:', error)
    return NextResponse.json(
      { error: 'Failed to delete farm data' },
      { status: 500 }
    )
  }
}
