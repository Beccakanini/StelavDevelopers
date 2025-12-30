const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Import your routes
const projectRoutes = require('./routes/projects');
const uploadRoutes = require('./routes/uploads');
const contactRoutes = require('./routes/contacts');
const { initializeDatabase } = require('../config/database');

const app = express();

// Constants
const UPLOADS_PATH = '/home3/stelavde/public_html/public/uploads';
const PUBLIC_PATH = '/home3/stelavde/public_html/public';

console.log('🚀 Server Starting...');


/* ------------------------------------------
   ✅ MIDDLEWARE
-------------------------------------------*/
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

/* ------------------------------------------
   ✅ STATIC FILES - MUST COME BEFORE ROUTES
-------------------------------------------*/


// Serve uploads
if (fs.existsSync(UPLOADS_PATH)) {
  app.use('/uploads', express.static(UPLOADS_PATH, {
    setHeaders: (res, filePath) => {
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      
    }
  }));
  
} else {
  
}

// Serve admin and main site
app.use('/admin', express.static(PUBLIC_PATH));
app.use(express.static(PUBLIC_PATH));


/* ------------------------------------------
   ✅ API ROUTES - IMPORTANT: Mount them!
-------------------------------------------*/



app.use('/admin/api/projects', projectRoutes);
console.log('✅ Projects routes mounted at /admin/api/projects');

app.use('/admin/api/uploads', uploadRoutes);
console.log('✅ Uploads routes mounted at /admin/api/uploads');

// app.use('/admin/api/contacts', contactRoutes);
// console.log('✅ Contacts routes mounted');

/* ------------------------------------------
   ✅ TEST ENDPOINTS (Keep these!)
-------------------------------------------*/
app.get('/admin/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Node.js app is fully working',
    routes: [
      '/admin/api/projects',
      '/admin/api/uploads',
      '/admin/api/health'
    ],
    uploadsPath: UPLOADS_PATH,
    timestamp: new Date().toISOString()
  });
});

app.get('/create-test-file', (req, res) => {
  const testFile = path.join(UPLOADS_PATH, 'test.txt');
  try {
    fs.writeFileSync(testFile, `Node.js test file created at ${new Date().toISOString()}`);
    res.json({
      success: true,
      message: 'Test file created',
      path: testFile,
      exists: fs.existsSync(testFile)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// List all uploads (for debugging)
app.get('/list-uploads', (req, res) => {
  try {
    if (!fs.existsSync(UPLOADS_PATH)) {
      return res.json({
        success: false,
        error: 'Uploads directory does not exist',
        path: UPLOADS_PATH
      });
    }

    const folders = fs.readdirSync(UPLOADS_PATH)
      .filter(item => {
        const itemPath = path.join(UPLOADS_PATH, item);
        return fs.statSync(itemPath).isDirectory();
      })
      .map(folder => {
        const folderPath = path.join(UPLOADS_PATH, folder);
        const files = fs.readdirSync(folderPath);
        return {
          folder,
          files: files,
          fileCount: files.length
        };
      });

    res.json({
      success: true,
      uploadsPath: UPLOADS_PATH,
      folders: folders,
      totalFolders: folders.length
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      stack: error.stack
    });
  }
});

// Debug endpoint to check folder structure
app.get('/debug-uploads', (req, res) => {
  try {
    const result = {
      uploadsPath: UPLOADS_PATH,
      exists: fs.existsSync(UPLOADS_PATH),
      isDirectory: fs.existsSync(UPLOADS_PATH) ? fs.statSync(UPLOADS_PATH).isDirectory() : false,
      folders: []
    };

    if (result.exists && result.isDirectory) {
      result.folders = fs.readdirSync(UPLOADS_PATH).map(item => {
        const itemPath = path.join(UPLOADS_PATH, item);
        const isDir = fs.statSync(itemPath).isDirectory();
        return {
          name: item,
          isDirectory: isDir,
          files: isDir ? fs.readdirSync(itemPath).slice(0, 10) : [] // First 10 files only
        };
      });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: error.message,
      stack: error.stack
    });
  }
});

// ✅ SERVE UPLOADED FILES - Direct route to serve images
app.get('/admin/api/uploads/serve/:folder/:filename', (req, res) => {
  const { folder, filename } = req.params;
  const filePath = path.join(UPLOADS_PATH, folder, filename);
  
 
  
  if (!fs.existsSync(filePath)) {
    console.log(`❌ File not found: ${filePath}`);
    return res.status(404).json({
      success: false,
      error: 'File not found',
      path: filePath
    });
  }
  
  // Get file extension to set proper Content-Type
  const ext = path.extname(filename).toLowerCase();
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf'
  };
  
  const contentType = mimeTypes[ext] || 'application/octet-stream';
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'public, max-age=31536000');
  
  // Send the file directly - NO REDIRECT
  res.sendFile(filePath);
});

/* ------------------------------------------
   ✅ FALLBACK ROUTES
-------------------------------------------*/
app.get('/admin', (req, res) => {
  res.sendFile(path.join(PUBLIC_PATH, 'admin.html'));
});

app.get('*', (req, res) => {
  res.sendFile(path.join(PUBLIC_PATH, 'index.html'));
});

/* ------------------------------------------
   ✅ ERROR HANDLER
-------------------------------------------*/
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error',
    timestamp: new Date().toISOString(),
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

/* ------------------------------------------
   ✅ SERVER STARTUP
-------------------------------------------*/
async function startServer() {
  try {
    await initializeDatabase();
    
    
    // Test the uploads directory
    console.log('\n📁 Uploads Directory Status:');
    console.log('  Path:', UPLOADS_PATH);
    console.log('  Exists:', fs.existsSync(UPLOADS_PATH));
    if (fs.existsSync(UPLOADS_PATH)) {
      const stats = fs.statSync(UPLOADS_PATH);
      console.log('  Is Directory:', stats.isDirectory());
      console.log('  Permissions:', (stats.mode & parseInt('777', 8)).toString(8));
      
      // List existing project folders
      const folders = fs.readdirSync(UPLOADS_PATH)
        .filter(item => {
          const itemPath = path.join(UPLOADS_PATH, item);
          return fs.statSync(itemPath).isDirectory();
        });
      console.log('  Existing project folders:', folders);
    }
    
  } catch (err) {
    console.error('❌ Database initialization failed:', err);
  }
}

// Only start the server if this file is run directly
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`\n🚀 Server running on port ${PORT}`);
    console.log(`🌐 http://localhost:${PORT}`);
  });
}

startServer();

module.exports = app;