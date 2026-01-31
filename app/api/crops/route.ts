import { NextResponse } from 'next/server'
import { getMongoClient } from '@/lib/mongodb'

// GET /api/crops - Fetch all crops or a specific crop by ID
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const cropId = searchParams.get('id')

    const db = await getMongoClient()
    
    if (!db) {
      // Fallback to JSON file if MongoDB is not available
      return NextResponse.json({ 
        error: 'Database not available',
        fallback: true 
      }, { status: 503 })
    }

    const cropsCollection = db.collection('crops')

    if (cropId) {
      // Fetch a specific crop by ID
      const crop = await cropsCollection.findOne({ id: cropId })
      
      if (!crop) {
        return NextResponse.json({ error: 'Crop not found' }, { status: 404 })
      }

      return NextResponse.json(crop)
    } else {
      // Fetch all crops
      const crops = await cropsCollection.find({}).toArray()
      return NextResponse.json(crops)
    }
  } catch (error) {
    console.error('Error fetching crops:', error)
    return NextResponse.json({ 
      error: 'Failed to fetch crops',
      fallback: true 
    }, { status: 500 })
  }
}

// POST /api/crops - Add a new crop to the database
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { id, name, water, soil, season, pestRisk, description, temp, rainfall, seedCostPerAcre } = body

    if (!id || !name) {
      return NextResponse.json({ error: 'Crop ID and name are required' }, { status: 400 })
    }

    const db = await getMongoClient()
    
    if (!db) {
      return NextResponse.json({ error: 'Database not available' }, { status: 503 })
    }

    const cropsCollection = db.collection('crops')

    // Check if crop already exists
    const existingCrop = await cropsCollection.findOne({ id })
    
    if (existingCrop) {
      return NextResponse.json({ error: 'Crop with this ID already exists' }, { status: 409 })
    }

    // Insert the new crop
    const crop = {
      id,
      name,
      water,
      soil: Array.isArray(soil) ? soil : [soil],
      season: Array.isArray(season) ? season : [season],
      pestRisk,
      description,
      temp,
      rainfall,
      seedCostPerAcre,
      createdAt: new Date(),
      updatedAt: new Date()
    }

    await cropsCollection.insertOne(crop)

    return NextResponse.json({ 
      message: 'Crop added successfully',
      crop 
    }, { status: 201 })
  } catch (error) {
    console.error('Error adding crop:', error)
    return NextResponse.json({ error: 'Failed to add crop' }, { status: 500 })
  }
}

// PUT /api/crops - Update an existing crop
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, name, water, soil, season, pestRisk, description, temp, rainfall, seedCostPerAcre } = body

    if (!id) {
      return NextResponse.json({ error: 'Crop ID is required' }, { status: 400 })
    }

    const db = await getMongoClient()
    
    if (!db) {
      return NextResponse.json({ error: 'Database not available' }, { status: 503 })
    }

    const cropsCollection = db.collection('crops')

    const updateData: any = { updatedAt: new Date() }
    if (name) updateData.name = name
    if (water) updateData.water = water
    if (soil) updateData.soil = Array.isArray(soil) ? soil : [soil]
    if (season) updateData.season = Array.isArray(season) ? season : [season]
    if (pestRisk) updateData.pestRisk = pestRisk
    if (description) updateData.description = description
    if (temp) updateData.temp = temp
    if (rainfall) updateData.rainfall = rainfall
    if (seedCostPerAcre !== undefined) updateData.seedCostPerAcre = seedCostPerAcre

    const result = await cropsCollection.updateOne(
      { id },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Crop not found' }, { status: 404 })
    }

    return NextResponse.json({ 
      message: 'Crop updated successfully',
      modified: result.modifiedCount > 0 
    })
  } catch (error) {
    console.error('Error updating crop:', error)
    return NextResponse.json({ error: 'Failed to update crop' }, { status: 500 })
  }
}

// DELETE /api/crops - Delete a crop
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const cropId = searchParams.get('id')

    if (!cropId) {
      return NextResponse.json({ error: 'Crop ID is required' }, { status: 400 })
    }

    const db = await getMongoClient()
    
    if (!db) {
      return NextResponse.json({ error: 'Database not available' }, { status: 503 })
    }

    const cropsCollection = db.collection('crops')

    const result = await cropsCollection.deleteOne({ id: cropId })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Crop not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Crop deleted successfully' })
  } catch (error) {
    console.error('Error deleting crop:', error)
    return NextResponse.json({ error: 'Failed to delete crop' }, { status: 500 })
  }
}
