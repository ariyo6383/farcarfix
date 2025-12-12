# 🚀 Far Car Fix Backend - Deployment Checklist

## ✅ Pre-Deployment Checklist

### 1. Environment Setup
- [ ] PostgreSQL database created and accessible
- [ ] Redis instance running and accessible
- [ ] AWS S3 bucket created with proper permissions
- [ ] OpenAI API key obtained and tested
- [ ] All environment variables configured in `.env`
- [ ] JWT secrets generated (use strong random strings)
- [ ] CORS origins configured for production frontend URL

### 2. Database Setup
- [ ] Run `schema.sql` to create all tables
- [ ] Verify all 10 tables are created
- [ ] Check indexes are created
- [ ] Verify triggers are working
- [ ] Seed initial vehicle issues data
- [ ] Test database connection from application

### 3. Security Configuration
- [ ] Change default JWT secrets
- [ ] Configure strong database passwords
- [ ] Set up SSL/TLS for database connections
- [ ] Configure HTTPS for API endpoints
- [ ] Set up firewall rules
- [ ] Enable rate limiting
- [ ] Configure CORS properly
- [ ] Set up Helmet security headers

### 4. External Services
- [ ] AWS S3 bucket configured with proper IAM roles
- [ ] OpenAI API key tested and rate limits checked
- [ ] Redis connection tested
- [ ] Email service configured (SendGrid/AWS SES)
- [ ] SMS service configured (Twilio) - optional
- [ ] Push notification service configured (FCM) - optional

### 5. Code Quality
- [ ] Run `npm run lint` - no errors
- [ ] Run `npm run build` - successful compilation
- [ ] Run `npm test` - all tests passing
- [ ] Code reviewed and approved
- [ ] No sensitive data in code
- [ ] No console.logs in production code

### 6. Performance
- [ ] Database queries optimized with indexes
- [ ] Image compression configured
- [ ] Rate limiting configured
- [ ] Caching strategy implemented
- [ ] Connection pooling configured

### 7. Monitoring & Logging
- [ ] Winston logger configured
- [ ] Log files rotation set up
- [ ] Error tracking service integrated (Sentry/Rollbar)
- [ ] API logging to database enabled
- [ ] Health check endpoint tested
- [ ] Uptime monitoring configured

## 🔧 Deployment Steps

### Step 1: Prepare Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Install Redis
sudo apt install redis-server

# Install PM2 for process management
sudo npm install -g pm2
```

### Step 2: Clone and Setup

```bash
# Clone repository
git clone <your-repo-url>
cd backend

# Install dependencies
npm ci --only=production

# Build TypeScript
npm run build
```

### Step 3: Configure Environment

```bash
# Create .env file
nano .env

# Add all production environment variables
# NEVER commit .env to git!
```

### Step 4: Database Setup

```bash
# Create database
sudo -u postgres psql
CREATE DATABASE farcarfix;
\q

# Run schema
psql -U postgres -d farcarfix -f src/database/schema.sql
```

### Step 5: Start Application

```bash
# Start with PM2
pm2 start dist/server.js --name farcarfix-api

# Save PM2 configuration
pm2 save

# Set up PM2 to start on boot
pm2 startup
```

### Step 6: Configure Nginx (Reverse Proxy)

```nginx
server {
    listen 80;
    server_name api.farcarfix.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### Step 7: SSL Certificate

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d api.farcarfix.com
```

### Step 8: Verify Deployment

```bash
# Check if server is running
pm2 status

# Check logs
pm2 logs farcarfix-api

# Test health endpoint
curl https://api.farcarfix.com/health

# Test API endpoint
curl https://api.farcarfix.com/api
```

## 🔍 Post-Deployment Verification

### API Endpoints Testing

```bash
# Health check
curl https://api.farcarfix.com/health

# Register user
curl -X POST https://api.farcarfix.com/api/auth/register/user \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!",
    "full_name": "Test User"
  }'

# Login
curl -X POST https://api.farcarfix.com/api/auth/login/user \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'
```

### Database Verification

```bash
# Connect to database
psql -U postgres -d farcarfix

# Check tables
\dt

# Check sample data
SELECT COUNT(*) FROM vehicle_issues;
SELECT COUNT(*) FROM users;

# Check indexes
\di
```

### Performance Testing

```bash
# Install Apache Bench
sudo apt install apache2-utils

# Test API performance
ab -n 1000 -c 10 https://api.farcarfix.com/health
```

## 📊 Monitoring Setup

### PM2 Monitoring

```bash
# Monitor in real-time
pm2 monit

# View logs
pm2 logs

# View metrics
pm2 describe farcarfix-api
```

### Database Monitoring

```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity;

-- Check slow queries
SELECT query, calls, total_time, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

### Redis Monitoring

```bash
# Connect to Redis
redis-cli

# Check info
INFO

# Monitor commands
MONITOR
```

## 🔄 Continuous Deployment

### GitHub Actions Example

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /var/www/farcarfix-backend
            git pull origin main
            npm ci --only=production
            npm run build
            pm2 restart farcarfix-api
```

## 🆘 Troubleshooting

### Server Won't Start

```bash
# Check logs
pm2 logs farcarfix-api --lines 100

# Check if port is in use
sudo lsof -i :5000

# Check environment variables
pm2 env 0
```

### Database Connection Issues

```bash
# Test PostgreSQL connection
psql -U postgres -d farcarfix -c "SELECT 1"

# Check PostgreSQL status
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### Redis Connection Issues

```bash
# Test Redis connection
redis-cli ping

# Check Redis status
sudo systemctl status redis

# Restart Redis
sudo systemctl restart redis
```

## 📝 Maintenance Tasks

### Daily
- [ ] Check server logs for errors
- [ ] Monitor API response times
- [ ] Check database performance

### Weekly
- [ ] Review API usage statistics
- [ ] Check disk space
- [ ] Review error logs
- [ ] Update dependencies (security patches)

### Monthly
- [ ] Database backup verification
- [ ] Performance optimization review
- [ ] Security audit
- [ ] Update documentation

## 🔐 Security Best Practices

1. **Never commit sensitive data**
   - Use environment variables
   - Add `.env` to `.gitignore`

2. **Keep dependencies updated**
   ```bash
   npm audit
   npm audit fix
   ```

3. **Use strong passwords**
   - Database passwords
   - JWT secrets
   - API keys

4. **Enable HTTPS only**
   - Redirect HTTP to HTTPS
   - Use HSTS headers

5. **Regular backups**
   ```bash
   # Backup database
   pg_dump -U postgres farcarfix > backup_$(date +%Y%m%d).sql
   ```

6. **Monitor for suspicious activity**
   - Check API logs regularly
   - Set up alerts for unusual patterns

## ✅ Final Checklist

- [ ] All environment variables set
- [ ] Database schema deployed
- [ ] Application running on PM2
- [ ] Nginx configured
- [ ] SSL certificate installed
- [ ] Health check passing
- [ ] API endpoints tested
- [ ] Monitoring configured
- [ ] Backups scheduled
- [ ] Documentation updated
- [ ] Team notified

## 🎉 Deployment Complete!

Your Far Car Fix backend is now live and ready to serve requests!

**API URL**: https://api.farcarfix.com
**Health Check**: https://api.farcarfix.com/health
**Documentation**: https://api.farcarfix.com/api/docs

---

**Need Help?**
- Check logs: `pm2 logs farcarfix-api`
- Contact: devops@farcarfix.com
