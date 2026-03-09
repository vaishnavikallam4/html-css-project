# 🔑 Admin Credentials - MediCare System

## Admin Login Details

### Method 1: Username Login
```
Username: admin
Password: admin123
```

### Method 2: Email Login
```
Email: admin@medicare.com
Password: admin123
```

---

## How to Login as Admin

### Option 1: Manual Login
1. Go to **Login Page** ([login.html](login.html))
2. Click on **"Admin Login"** tab
3. Enter credentials:
   - **Username:** `admin`
   - **Password:** `admin123`
4. Click **"Login"**
5. You'll be redirected to **Admin Dashboard**

### Option 2: Quick Demo Login
1. Go to **Login Page**
2. Click **"Admin Demo"** button
3. Instant access to Admin Dashboard!

---

## Admin Dashboard Features

Once logged in as admin, you can:

✅ **View Statistics**
- Total appointments today
- Total patients registered
- Active doctors count
- Revenue tracking

✅ **Manage Appointments**
- View all patient appointments
- See appointment status
- Access patient details (masked Aadhaar)

✅ **Analytics**
- 7-day appointment trends
- Top performing doctors
- Patient flow statistics

✅ **System Monitoring**
- System alerts
- High load warnings
- New registrations

---

## Security Notes

⚠️ **Important:** 
- These credentials are for **demo/testing purposes only**
- In production, use strong passwords and secure authentication
- Current system stores credentials in JavaScript (client-side only)
- For production, implement server-side authentication

---

## Testing Admin Access

### Test 1: Valid Admin Login
```
1. Open login.html
2. Enter: admin / admin123
3. ✅ Should redirect to admin-dashboard.html
```

### Test 2: Invalid Credentials
```
1. Enter: admin / wrongpassword
2. ❌ Should show error: "Invalid credentials"
```

### Test 3: Quick Access
```
1. Click "Admin Demo" button
2. ✅ Instant access to admin panel
```

---

## Patient vs Admin Access

| Feature | Patient | Admin |
|---------|---------|-------|
| Dashboard | Patient Dashboard | Admin Analytics |
| View Doctors | ✅ Yes | ✅ Yes |
| Book Appointments | ✅ Yes | ❌ No (View Only) |
| View All Patients | ❌ No | ✅ Yes |
| System Analytics | ❌ No | ✅ Yes |
| Manage Reports | Own Only | All Patients |

---

## Credentials Location in Code

The admin credentials are stored in `script.js`:

```javascript
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123',
    email: 'admin@medicare.com',
    role: 'admin'
};
```

---

## Changing Admin Password

To change the admin password:

1. Open **script.js**
2. Find `ADMIN_CREDENTIALS` object
3. Change the password value
4. Save the file

Example:
```javascript
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'YourNewPassword123!',  // ← Change here
    email: 'admin@medicare.com',
    role: 'admin'
};
```

---

## Quick Reference Card

```
┌─────────────────────────────────────┐
│     MEDICARE ADMIN ACCESS           │
├─────────────────────────────────────┤
│  Username: admin                    │
│  Password: admin123                 │
│  Email: admin@medicare.com          │
│                                     │
│  Access: Admin Dashboard            │
│  URL: admin-dashboard.html          │
└─────────────────────────────────────┘
```

---

## Support

If you forget the admin credentials:
1. Check this file (ADMIN_CREDENTIALS.md)
2. Or check the yellow info box on login page
3. Or use "Admin Demo" quick login button

---

**Remember:** For production use, implement proper security:
- Hash passwords
- Use server-side authentication
- Add two-factor authentication
- Implement session timeouts
- Use HTTPS

---

*Created: March 8, 2026*  
*MediCare Admin System v1.0*
