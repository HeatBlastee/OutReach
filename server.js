require('dotenv').config(); // Load environment variables
const express = require('express');
const { createClient } = require('@supabase/supabase-js');

const app = express();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_KEY. Please set them in your environment variables.");
}

const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

app.get('/track', async (req, res) => {
  const emailId = req.query.id;
  const time = new Date().toISOString();
  
  if (emailId) {
    const decodedEmail = Buffer.from(emailId, 'base64').toString('utf8');
    console.log(`[${time}] EMAIL OPENED BY: ${decodedEmail}`);
    
    // Insert into Supabase
    if (supabase) {
      try {
        const { error } = await supabase
          .from('email_opens')
          .insert([{ email: decodedEmail }]);
        
        if (error) {
          console.error("Supabase insert error:", error.message);
        } else {
          console.log(`Successfully logged ${decodedEmail} to Supabase`);
        }
      } catch (err) {
        console.error("Database error:", err.message);
      }
    }
  }
  
  // Base64 for a 1x1 transparent GIF image
  const pixel = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
  
  res.writeHead(200, {
    'Content-Type': 'image/gif',
    'Content-Length': pixel.length,
    'Cache-Control': 'no-store, no-cache, must-revalidate, private'
  });
  
  res.end(pixel);
});

app.get('/', (req, res) => {
  res.send('Tracking server is running correctly with Supabase sync.');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Tracking server started on port ${PORT}`);
});
