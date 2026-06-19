import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://clwovivzogszhgsivtwi.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3N1ZXIiOiJzdXBhYmFzZSIsInJlZiI6ImNsd292aXZ6b2dzemhnc2l2dHdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDI2MzI0NTAsImV4cCI6MjA1ODIxMDQ1MH0.Oatp6o9-3Z2-f9uHn8fHnEnEnEnEnEnEnEnEnEnEnEn'

const supabase = createClient(supabaseUrl, supabaseKey)

async function inspect() {
  const { data, error } = await supabase.from('products').select('*').limit(1)
  if (error) {
    console.error('Error:', error)
    return
  }
  if (data && data.length > 0) {
    console.log('Columns in products table:', Object.keys(data[0]))
  } else {
    console.log('No data found in products table')
  }
}

inspect()
