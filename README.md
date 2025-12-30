# STELAV DEVELOPERS - Construction & Real Estate App

A professional construction and real estate management platform featuring a client-facing website, admin dashboard, and project management system.

## 🏗️ Features

### Client-Facing Website
- **Multi-page Architecture**: Home, Services, Properties, Portfolio, Contact
- **Service Offerings**: Custom homes, commercial construction, renovations
- **Real Estate Listings**: Properties for sale, rent, and new construction
- **Project Portfolio**: Gallery of completed projects
- **Contact System**: AWS SES email integration
- **Responsive Design**: Mobile-friendly interface

### Admin Dashboard
- **Project Management**: Create, update, and track construction projects
- **Property Management**: List properties with sale/rent/construction types
- **Client Portal**: Demo login system for client project access
- **File Uploads**: AWS S3 integration for project photos and documents
- **Contact Management**: View and manage customer inquiries

### Technical Features
- **CSP Compliant**: Content Security Policy compliant (no inline scripts)
- **Component Architecture**: Reusable navbar and footer components
- **Email Integration**: AWS SES for contact form notifications
- **Database**: SQLite for local development, configurable for production
- **Cloud Storage**: AWS S3 for file uploads
- **Modern JavaScript**: ES6+ features with clean code structure

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- AWS Account (for SES email and S3 storage)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/construction-real-estate-app.git
   cd construction-real-estate-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your AWS credentials and configuration
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Open your browser**
   - Client website: `http://localhost:3001/client.html`
   - Admin dashboard: `http://localhost:3001`

## ⚙️ Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# AWS Configuration
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
S3_BUCKET_NAME=your_s3_bucket_name

# Email Configuration
BUSINESS_EMAIL=lvndrjuma@mail.com
FROM_EMAIL=noreply@stelavdevelopers.com

# Server Configuration
PORT=3001
NODE_ENV=development
```

### AWS SES Setup

1. **Verify Email Addresses** (Sandbox Mode):
   - Go to AWS SES Console
   - Verify `FROM_EMAIL` and `BUSINESS_EMAIL` addresses
   - Check your email and click verification links

2. **Request Production Access** (Optional):
   - For sending to any email address
   - Submit request in SES Console
   - Usually approved within 24-48 hours

### AWS S3 Setup

1. **Create S3 Bucket**:
   - Create bucket for file uploads
   - Configure public read access for uploaded files
   - Update bucket name in `.env`

## 📁 Project Structure

```
construction-real-estate-app/
├── public/                 # Client-facing website files
│   ├── client.html        # Homepage
│   ├── services.html      # Services page
│   ├── properties.html    # Properties page
│   ├── portfolio.html     # Portfolio page
│   ├── contact.html       # Contact page
│   ├── css/               # Stylesheets
│   ├── js/                # Client-side JavaScript
│   ├── images/            # Static images
│   └── components/        # Reusable HTML components
├── src/
│   ├── backend/           # Server-side code
│   │   ├── server.js      # Main server file
│   │   └── routes/        # API routes
│   ├── config/            # Configuration files
│   │   ├── aws.js         # AWS S3/SES configuration
│   │   └── database.js    # Database configuration
│   └── models/            # Database models
├── database/              # SQLite database files
├── .env.example          # Environment variables template
├── .gitignore           # Git ignore rules
└── package.json         # Dependencies and scripts
```

## 🔧 Development

### Adding New Features

1. **Client-side changes**: Edit files in `public/`
2. **Server-side changes**: Edit files in `src/backend/`
3. **Database changes**: Update models in `src/models/`
4. **Styling**: Edit CSS files in `public/css/`

### Running in Development

```bash
npm start                 # Start server
npm run dev              # Start with auto-reload (if configured)
```

### Testing

```bash
# Test contact form (local)
curl -X POST http://localhost:3001/api/contacts/contact \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"test@example.com","message":"Test message"}'
```

## 🚀 Deployment

### EC2 Deployment

1. **Launch EC2 Instance**:
   - Choose Amazon Linux 2 or Ubuntu
   - Configure security groups (HTTP, HTTPS, SSH)
   - Attach IAM role with SES and S3 permissions

2. **Install Dependencies**:
   ```bash
   # Update system
   sudo yum update -y  # Amazon Linux
   # sudo apt update && sudo apt upgrade -y  # Ubuntu

   # Install Node.js
   curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
   sudo yum install -y nodejs  # Amazon Linux
   
   # Install Git
   sudo yum install -y git  # Amazon Linux
   
   # Install PM2 for process management
   sudo npm install -g pm2
   ```

3. **Deploy Application**:
   ```bash
   # Clone repository
   git clone https://github.com/yourusername/construction-real-estate-app.git
   cd construction-real-estate-app
   
   # Install dependencies
   npm install
   
   # Create production environment file
   cp .env.example .env
   nano .env  # Add your production values
   
   # Start with PM2
   pm2 start src/backend/server.js --name construction-app
   pm2 startup
   pm2 save
   ```

4. **Configure Nginx** (Optional):
   ```bash
   sudo yum install -y nginx
   # Configure nginx to proxy to your app
   # Set up SSL with Let's Encrypt
   ```

### Updates

```bash
# On EC2 instance
cd construction-real-estate-app
git pull
npm install
pm2 restart construction-app
```

## 📧 Email System

The contact form uses AWS SES to send:

1. **Business Notification**: Sent to `BUSINESS_EMAIL` with inquiry details
2. **Customer Confirmation**: Sent to customer with next steps and company info

### Email Templates

- Professional HTML templates with company branding
- Text fallbacks for all email clients
- Service-specific messaging based on inquiry type

## 🎨 Customization

### Branding

1. **Logo**: Replace `public/images/stelav-logo.svg`
2. **Colors**: Update CSS variables in `public/css/client-style.css`
3. **Company Info**: Update contact details in components and emails
4. **Services**: Modify service offerings in `public/services.html`

### Content

1. **Homepage**: Edit `public/client.html`
2. **Services**: Edit `public/services.html`
3. **Portfolio**: Add projects via admin dashboard
4. **Properties**: Add listings via admin dashboard

## 🔒 Security

- Content Security Policy (CSP) compliant
- Environment variables for sensitive data
- AWS IAM roles for cloud permissions
- Input validation and sanitization
- SQL injection prevention with parameterized queries

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support, email lvndrjuma@mail.com or create an issue in the repository.

## 🚀 Future Enhancements

- [ ] Payment integration (Stripe/PayPal)
- [ ] Real-time chat system
- [ ] Mobile app development
- [ ] Advanced project tracking
- [ ] Client document sharing
- [ ] Automated invoice generation
- [ ] CRM integration
- [ ] Advanced reporting and analytics
