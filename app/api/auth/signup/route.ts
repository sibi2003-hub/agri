import { NextResponse } from 'next/server'
import { getMongoClient } from '@/lib/mongodb'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, gmail, password } = body

    // Validation
    if (!name || !gmail || !password) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    // Connect to MongoDB
    const db = await getMongoClient()
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    const normalizedEmail = gmail.toLowerCase().trim()

    // Check if user already exists
    const existingUser = await db.collection('users').findOne({
      gmail: normalizedEmail
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Create new user
    const newUser = {
      name,
      gmail: normalizedEmail,
      password, // Note: In production, hash this password!
      createdAt: new Date(),
    }

    const result = await db.collection('users').insertOne(newUser)

    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = newUser
    
    return NextResponse.json({
      success: true,
      user: {
        ...userWithoutPassword,
        _id: result.insertedId.toString()
      }
    })

  } catch (error) {
    console.error('Signup error:', error)
    return NextResponse.json(
      { error: 'Signup failed' },
      { status: 500 }
    )
  }
}
