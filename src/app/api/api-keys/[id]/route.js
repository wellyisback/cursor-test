import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// GET - 獲取特定 API 金鑰
export async function GET(request, { params }) {
  try {
    const { id } = params

    const { data, error } = await supabaseAdmin
      .from('api_keys')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching API key:', error)
      return NextResponse.json({ error: 'API key not found' }, { status: 404 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT - 更新 API 金鑰
export async function PUT(request, { params }) {
  try {
    const { id } = params
    const body = await request.json()
    const { name, description, permissions, monthly_limit } = body

    const { data, error } = await supabaseAdmin
      .from('api_keys')
      .update({
        name,
        description: description || '',
        permissions: permissions || [],
        monthly_limit: monthly_limit || 1000,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()

    if (error) {
      console.error('Error updating API key:', error)
      return NextResponse.json({ error: 'Failed to update API key' }, { status: 500 })
    }

    if (data.length === 0) {
      return NextResponse.json({ error: 'API key not found' }, { status: 404 })
    }

    return NextResponse.json(data[0])
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE - 刪除 API 金鑰
export async function DELETE(request, { params }) {
  try {
    const { id } = params

    const { error } = await supabaseAdmin
      .from('api_keys')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting API key:', error)
      return NextResponse.json({ error: 'Failed to delete API key' }, { status: 500 })
    }

    return NextResponse.json({ message: 'API key deleted successfully' })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

