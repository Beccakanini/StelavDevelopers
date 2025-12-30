const { sequelize } = require('../config/database');
const { DataTypes } = require('sequelize');

// Project Model
const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 255]
    }
  },
  type: {
    type: DataTypes.ENUM,
    values: [
      'Commercial Construction',
      'Residential Development', 
      'Renovation & Remodeling',
      'Custom Home Construction',
      'Real Estate Sale',
      'Real Estate Rental',
      'Infrastructure'
    ],
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  status: {
    type: DataTypes.ENUM,
    values: ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'],
    defaultValue: 'Planning'
  },
  priority: {
    type: DataTypes.ENUM,
    values: ['Low', 'Medium', 'High', 'Critical'],
    defaultValue: 'Medium'
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  actualStartDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  actualEndDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  budget: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  actualCost: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  city: {
    type: DataTypes.STRING,
    allowNull: true
  },
  state: {
    type: DataTypes.STRING,
    allowNull: true
  },
  zipCode: {
    type: DataTypes.STRING,
    allowNull: true
  },
  contractor: {
    type: DataTypes.STRING,
    allowNull: true
  },
  architect: {
    type: DataTypes.STRING,
    allowNull: true
  },
  projectManager: {
    type: DataTypes.STRING,
    allowNull: true
  },
  progress: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 100
    }
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  // Option 1: Remove the problematic apostrophe (recommended)
listingType: {
  type: DataTypes.ENUM,
  values: ['for-sale', 'for-rent', 'client-project'],
  allowNull: true,
},
  // Property-specific fields
  bedrooms: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0,
      max: 20
    },
    comment: 'Number of bedrooms (for residential properties)'
  },
  bathrooms: {
    type: DataTypes.DECIMAL(3, 1),
    allowNull: true,
    validate: {
      min: 0,
      max: 20
    },
    comment: 'Number of bathrooms (for residential properties)'
  },
  squareFootage: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0
    },
    comment: 'Total square footage of the property'
  },
  price: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: true,
    validate: {
      min: 0
    },
    comment: 'Sale price for for-sale properties'
  },
  monthlyRent: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    validate: {
      min: 0
    },
    comment: 'Monthly rent for for-rent properties'
  },
  listingImageUrl: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'URL of the main listing image for this property - used on properties listing page'
  },
  airbnbUrl: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Airbnb listing URL for booking this property'
  },
  bookingComUrl: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Booking.com listing URL for booking this property'
  }
}, {
  timestamps: true,
  paranoid: true, // Soft delete
  indexes: [
    { fields: ['status'] },
    { fields: ['type'] },
    { fields: ['startDate'] },
    { fields: ['endDate'] },
    { fields: ['priority'] }
  ]
});

// Client Model
const Client = sequelize.define('Client', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true
  },
  company: {
    type: DataTypes.STRING,
    allowNull: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  city: {
    type: DataTypes.STRING,
    allowNull: true
  },
  state: {
    type: DataTypes.STRING,
    allowNull: true
  },
  zipCode: {
    type: DataTypes.STRING,
    allowNull: true
  },
  clientType: {
    type: DataTypes.ENUM,
    values: ['Individual', 'Business', 'Government', 'Non-Profit'],
    defaultValue: 'Individual'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  timestamps: true,
  paranoid: true
});

// Project Files Model (to track S3 files in database)
const ProjectFile = sequelize.define('ProjectFile', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  filename: {
    type: DataTypes.STRING,
    allowNull: false
  },
  originalName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  s3Key: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  fileType: {
    type: DataTypes.ENUM,
    values: ['image', 'document', 'video', 'audio', 'other'],
    defaultValue: 'other'
  },
  mimeType: {
    type: DataTypes.STRING,
    allowNull: true
  },
  fileSize: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0
    }
  },
  category: {
    type: DataTypes.ENUM,
    values: [
      'blueprints', 'photos', 'permits', 'contracts', 
      'invoices', 'reports', 'plans', 'specifications', 'other'
    ],
    defaultValue: 'other'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  uploadedBy: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['s3Key'] },
    { fields: ['fileType'] },
    { fields: ['category'] }
  ]
});

// Project Milestones Model
const ProjectMilestone = sequelize.define('ProjectMilestone', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  completedDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM,
    values: ['Pending', 'In Progress', 'Completed', 'Overdue'],
    defaultValue: 'Pending'
  },
  priority: {
    type: DataTypes.ENUM,
    values: ['Low', 'Medium', 'High', 'Critical'],
    defaultValue: 'Medium'
  },
  assignedTo: {
    type: DataTypes.STRING,
    allowNull: true
  },
  estimatedHours: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  actualHours: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['status'] },
    { fields: ['dueDate'] },
    { fields: ['priority'] }
  ]
});

// Project Expenses Model
const ProjectExpense = sequelize.define('ProjectExpense', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  description: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  category: {
    type: DataTypes.ENUM,
    values: [
      'Materials', 'Labor', 'Equipment', 'Permits', 
      'Utilities', 'Transportation', 'Insurance', 'Other'
    ],
    allowNull: false
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  vendor: {
    type: DataTypes.STRING,
    allowNull: true
  },
  invoiceNumber: {
    type: DataTypes.STRING,
    allowNull: true
  },
  paymentStatus: {
    type: DataTypes.ENUM,
    values: ['Pending', 'Paid', 'Overdue', 'Cancelled'],
    defaultValue: 'Pending'
  },
  paidDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['category'] },
    { fields: ['date'] },
    { fields: ['paymentStatus'] }
  ]
});

// Define Associations
Project.belongsTo(Client, { foreignKey: 'clientId', allowNull: true });
Client.hasMany(Project, { foreignKey: 'clientId' });

Project.hasMany(ProjectFile, { foreignKey: 'projectId', onDelete: 'CASCADE' });
ProjectFile.belongsTo(Project, { foreignKey: 'projectId' });

Project.hasMany(ProjectMilestone, { foreignKey: 'projectId', onDelete: 'CASCADE' });
ProjectMilestone.belongsTo(Project, { foreignKey: 'projectId' });

Project.hasMany(ProjectExpense, { foreignKey: 'projectId', onDelete: 'CASCADE' });
ProjectExpense.belongsTo(Project, { foreignKey: 'projectId' });

module.exports = {
  Project,
  Client,
  ProjectFile,
  ProjectMilestone,
  ProjectExpense,
  sequelize
};
