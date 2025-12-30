// routes/uploads.js - CORRECTED VERSION (remove the serve redirect)
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Constants
const UPLOADS_PATH = '/home3/stelavde/public_html/public/uploads';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Get project name from request body, fallback to project ID
    let projectName = req.body.projectName || req.body.projectId || 'unknown-project';
    
    // Sanitize the project name for folder
    const sanitizedProjectName = sanitizeFolderName(projectName);
    
    // Create project folder path
    const projectPath = path.join(UPLOADS_PATH, sanitizedProjectName);
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(projectPath)) {
      fs.mkdirSync(projectPath, { recursive: true });
      
    }
    
    console.log(`📤 Uploading to folder: ${sanitizedProjectName}`);
    cb(null, projectPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const filename = uniqueSuffix + ext;
    console.log(`📄 Saving file as: ${filename}`);
    cb(null, filename);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Helper function to sanitize folder names
function sanitizeFolderName(name) {
  if (!name) return 'project';
  
  // Convert to lowercase
  let sanitized = name.toLowerCase();
  
  // Replace spaces with hyphens
  sanitized = sanitized.replace(/\s+/g, '-');
  
  // Remove special characters except hyphens
  sanitized = sanitized.replace(/[^a-z0-9-]/g, '');
  
  // Remove consecutive hyphens
  sanitized = sanitized.replace(/--+/g, '-');
  
  // Remove leading/trailing hyphens
  sanitized = sanitized.replace(/^-+|-+$/g, '');
  
  // Limit length
  sanitized = sanitized.substring(0, 50);
  
  // Ensure it's not empty
  if (!sanitized) sanitized = 'project';
  
  return sanitized;
}

// Helper function to find project folder
function findProjectFolder(identifier) {
  
  
  // First, try to find by sanitized name
  const sanitizedIdentifier = sanitizeFolderName(identifier);
  
  
  const sanitizedPath = path.join(UPLOADS_PATH, sanitizedIdentifier);
  if (fs.existsSync(sanitizedPath) && fs.statSync(sanitizedPath).isDirectory()) {
    
    return {
      folderName: sanitizedIdentifier,
      folderPath: sanitizedPath
    };
  }
  
  // If not found, check if identifier might already be a folder name
  const directPath = path.join(UPLOADS_PATH, identifier);
  if (fs.existsSync(directPath) && fs.statSync(directPath).isDirectory()) {
    
    return {
      folderName: identifier,
      folderPath: directPath
    };
  }
  
  // Try to find folder that starts with the identifier
  try {
    if (fs.existsSync(UPLOADS_PATH)) {
      const allFolders = fs.readdirSync(UPLOADS_PATH)
        .filter(item => {
          const itemPath = path.join(UPLOADS_PATH, item);
          return fs.statSync(itemPath).isDirectory();
        });
      
      
      
      // Find folder that contains the identifier or vice versa
      const matchingFolder = allFolders.find(folder => 
        folder.includes(identifier) || 
        identifier.includes(folder) ||
        folder.toLowerCase().includes(identifier.toLowerCase()) ||
        identifier.toLowerCase().includes(folder.toLowerCase())
      );
      
      if (matchingFolder) {
        
        return {
          folderName: matchingFolder,
          folderPath: path.join(UPLOADS_PATH, matchingFolder)
        };
      }
    }
  } catch (err) {
    console.error('Error searching for folder:', err);
  }
  
  
  return null;
}

/* ------------------------------------------
   ✅ UPLOAD ENDPOINTS
-------------------------------------------*/

// POST /admin/api/uploads/upload - Upload images
router.post('/upload', upload.array('images'), async (req, res) => {
  try {
    const { projectId, projectName } = req.body;
    const files = req.files;
    
    console.log(`📤 Upload request received:`);
    console.log(`   Project ID: ${projectId}`);
    console.log(`   Project Name: ${projectName}`);
    console.log(`   Files count: ${files ? files.length : 0}`);
    
    if (!files || files.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'No files uploaded' 
      });
    }
    
    // Get the folder name from the upload path
    const uploadedFolder = req.files[0]?.destination.split('/').pop();
    
    
    const savedFiles = files.map(file => {
      const fileData = {
        filename: file.filename,
        originalname: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        url: `/admin/api/uploads/serve/${uploadedFolder}/${file.filename}`,
        projectId: uploadedFolder
      };
      console.log(`📄 File saved: ${file.filename}`);
      return fileData;
    });
    
    console.log(`✅ Successfully uploaded ${files.length} file(s) to folder: ${uploadedFolder}`);
    
    res.json({
      success: true,
      message: `Successfully uploaded ${files.length} file(s)`,
      files: savedFiles,
      folder: uploadedFolder,
      projectId: uploadedFolder
    });
    
  } catch (error) {
    console.error('❌ Upload error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Upload failed',
      details: error.message 
    });
  }
});

// GET /admin/api/uploads/project/:identifier - Get images by project name or ID
router.get('/project/:identifier', (req, res) => {
  try {
    const { identifier } = req.params;
    
    
    // Find the project folder
    const projectFolder = findProjectFolder(identifier);
    
    if (!projectFolder) {
      
      return res.status(404).json({ 
        success: false, 
        error: 'Project folder not found',
        searchedIdentifier: identifier,
        suggestion: 'Check if the project folder exists in /uploads directory'
      });
    }
    
    
    
    // Check if folder exists and is readable
    if (!fs.existsSync(projectFolder.folderPath)) {
      
      return res.status(404).json({ 
        success: false, 
        error: 'Folder path does not exist',
        folderPath: projectFolder.folderPath
      });
    }
    
    // Read files from the folder
    const files = fs.readdirSync(projectFolder.folderPath);
    
    
    // Filter out non-image files and hidden files
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'];
    const imageFiles = files
      .filter(filename => {
        const ext = path.extname(filename).toLowerCase();
        const isImage = imageExtensions.includes(ext) && !filename.startsWith('.');
        if (!isImage) {
          
        }
        return isImage;
      })
      .map(filename => {
        const filePath = path.join(projectFolder.folderPath, filename);
        const stats = fs.statSync(filePath);
        
        // Construct the correct URL - use the server.js endpoint
        const imageUrl = `/admin/api/uploads/serve/${projectFolder.folderName}/${filename}`;
        
        console.log(`✅ Image found: ${filename} -> ${imageUrl}`);
        
        return {
          filename,
          size: stats.size,
          url: imageUrl,
          created: stats.birthtime,
          modified: stats.mtime,
          projectId: projectFolder.folderName
        };
      });
    
    console.log(`✅ Found ${imageFiles.length} image(s) in folder: ${projectFolder.folderName}`);
    
    res.json({
      success: true,
      files: imageFiles,
      folder: projectFolder.folderName,
      projectId: projectFolder.folderName,
      count: imageFiles.length,
      message: `Found ${imageFiles.length} images`
    });
    
  } catch (error) {
    console.error('❌ Error fetching project images:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// GET /admin/api/uploads/folders - List all project folders
router.get('/folders', (req, res) => {
  try {
    if (!fs.existsSync(UPLOADS_PATH)) {
      console.log(`❌ Uploads path does not exist: ${UPLOADS_PATH}`);
      return res.json({ 
        success: true, 
        folders: [],
        message: 'Uploads directory does not exist'
      });
    }
    
    const folders = fs.readdirSync(UPLOADS_PATH)
      .filter(item => {
        const itemPath = path.join(UPLOADS_PATH, item);
        return fs.statSync(itemPath).isDirectory();
      })
      .map(folder => {
        const folderPath = path.join(UPLOADS_PATH, folder);
        const files = fs.readdirSync(folderPath)
          .filter(filename => {
            const ext = path.extname(filename).toLowerCase();
            return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
          });
        
        return {
          name: folder,
          fileCount: files.length,
          files: files.slice(0, 5) // First 5 files
        };
      });
    
    console.log(`📁 Found ${folders.length} project folders`);
    
    res.json({
      success: true,
      folders,
      totalFolders: folders.length,
      uploadsPath: UPLOADS_PATH
    });
    
  } catch (error) {
    console.error('❌ Error listing folders:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error listing folders',
      details: error.message 
    });
  }
});

// DELETE /admin/api/uploads/delete/:folder/:filename - Delete image
router.delete('/delete/:folder/:filename', (req, res) => {
  try {
    const { folder, filename } = req.params;
    const filePath = path.join(UPLOADS_PATH, folder, filename);
    
    console.log(`🗑️ DELETE request: ${folder}/${filename}`);
    
    if (!fs.existsSync(filePath)) {
      console.log(`❌ File not found: ${filePath}`);
      return res.status(404).json({ 
        success: false, 
        error: 'File not found' 
      });
    }
    
    fs.unlinkSync(filePath);
    console.log(`✅ Deleted file: ${filePath}`);
    
    res.json({
      success: true,
      message: 'File deleted successfully',
      file: filename,
      folder: folder
    });
    
  } catch (error) {
    console.error('❌ Error deleting file:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error deleting file',
      details: error.message 
    });
  }
});

// REMOVE THIS ENTIRE ROUTE - It's causing the redirect loop
// router.get('/serve/:folder/:filename', (req, res) => {
//   const { folder, filename } = req.params;
//   console.log(`📤 /serve/${folder}/${filename} - Redirecting to main endpoint`);
//   res.redirect(`/admin/api/uploads/serve/${folder}/${filename}`);
// });

module.exports = router;