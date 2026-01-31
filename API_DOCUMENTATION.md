# AgriAI API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Currently using userId passed as query parameter. In production, implement JWT tokens.

---

## 📚 API Endpoints Reference

### Users API
**Base Path:** `/api/users`

#### GET - Fetch User Profile
```bash
GET /api/users?userId=USER_ID
```

**Response:**
```json
{
  "success": true,
  "user": {
    "_id": "ObjectId",
    "name": "John Farmer",
    "gmail": "john@example.com",
    "location": "Punjab",
    "createdAt": "2026-01-29T00:00:00Z",
    "updatedAt": "2026-01-29T00:00:00Z"
  }
}
```

#### PUT - Update User Profile
```bash
PUT /api/users
Content-Type: application/json

{
  "userId": "USER_ID",
  "name": "John Farmer",
  "gmail": "john@example.com",
  "location": "Punjab",
  "password": "newPassword123"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "_id": "ObjectId",
    "name": "John Farmer",
    "gmail": "john@example.com",
    "location": "Punjab"
  }
}
```

---

### Farms API
**Base Path:** `/api/farms`

#### GET - Fetch Farm Data
```bash
GET /api/farms?userId=USER_ID
```

**Response:**
```json
{
  "success": true,
  "farm": {
    "_id": "ObjectId",
    "userId": "USER_ID",
    "acres": 5.5,
    "soilType": "Loamy",
    "landMoisture": "Medium",
    "cropsGrown": "Wheat, Rice",
    "fertilizer": "Urea",
    "notes": "Well-irrigated field",
    "waterAvailability": "Good",
    "season": "Kharif",
    "year": 2026,
    "createdAt": "2026-01-29T00:00:00Z",
    "updatedAt": "2026-01-29T00:00:00Z"
  },
  "history": [
    {
      "_id": "ObjectId",
      "userId": "USER_ID",
      "acres": 5.5,
      "soilType": "Loamy",
      "year": 2026,
      "createdAt": "2026-01-29T00:00:00Z"
    }
  ]
}
```

#### POST - Create Farm Record
```bash
POST /api/farms
Content-Type: application/json

{
  "userId": "USER_ID",
  "acres": 5.5,
  "soilType": "Loamy",
  "landMoisture": "Medium",
  "cropsGrown": "Wheat, Rice",
  "fertilizer": "Urea",
  "notes": "Well-irrigated field",
  "waterAvailability": "Good",
  "season": "Kharif"
}
```

#### PUT - Update Farm Record
```bash
PUT /api/farms
Content-Type: application/json

{
  "farmId": "FARM_ID",
  "acres": 6.0,
  "soilType": "Sandy Loam"
}
```

#### DELETE - Delete Farm Record
```bash
DELETE /api/farms?farmId=FARM_ID
```

---

### Expenditures API
**Base Path:** `/api/expenditures`

#### GET - Fetch All Expenditures
```bash
GET /api/expenditures?userId=USER_ID
```

**Response:**
```json
{
  "success": true,
  "expenditures": [
    {
      "_id": "ObjectId",
      "userId": "USER_ID",
      "category": "Seeds",
      "amount": 2500,
      "description": "Wheat seeds",
      "date": "2026-01-15T00:00:00Z",
      "createdAt": "2026-01-29T00:00:00Z"
    }
  ],
  "total": 2500
}
```

#### POST - Create Expenditure
```bash
POST /api/expenditures
Content-Type: application/json

{
  "userId": "USER_ID",
  "category": "Seeds",
  "amount": 2500,
  "description": "Wheat seeds",
  "date": "2026-01-15T00:00:00Z"
}
```

#### PUT - Update Expenditure
```bash
PUT /api/expenditures
Content-Type: application/json

{
  "expenditureId": "EXPENSE_ID",
  "category": "Fertilizer",
  "amount": 3000
}
```

#### DELETE - Delete Expenditure
```bash
DELETE /api/expenditures?expenditureId=EXPENSE_ID
```

---

### Sales API
**Base Path:** `/api/sales`

#### GET - Fetch All Sales
```bash
GET /api/sales?userId=USER_ID
```

**Response:**
```json
{
  "success": true,
  "sales": [
    {
      "_id": "ObjectId",
      "userId": "USER_ID",
      "crop": "Wheat",
      "quantity": "500kg",
      "amount": 12500,
      "buyer": "Local Trader",
      "date": "2026-01-20T00:00:00Z",
      "createdAt": "2026-01-29T00:00:00Z"
    }
  ],
  "total": 12500
}
```

#### POST - Create Sale Record
```bash
POST /api/sales
Content-Type: application/json

{
  "userId": "USER_ID",
  "crop": "Wheat",
  "quantity": "500kg",
  "amount": 12500,
  "buyer": "Local Trader",
  "date": "2026-01-20T00:00:00Z"
}
```

#### PUT - Update Sale
```bash
PUT /api/sales
Content-Type: application/json

{
  "saleId": "SALE_ID",
  "amount": 13000
}
```

#### DELETE - Delete Sale
```bash
DELETE /api/sales?saleId=SALE_ID
```

---

### Income API
**Base Path:** `/api/income`

#### GET - Fetch All Income Records
```bash
GET /api/income?userId=USER_ID
```

**Response:**
```json
{
  "success": true,
  "income": [
    {
      "_id": "ObjectId",
      "userId": "USER_ID",
      "source": "Wheat Sales",
      "amount": 12500,
      "description": "Market sale",
      "date": "2026-01-20T00:00:00Z",
      "createdAt": "2026-01-29T00:00:00Z"
    }
  ],
  "total": 12500
}
```

#### POST - Create Income Record
```bash
POST /api/income
Content-Type: application/json

{
  "userId": "USER_ID",
  "source": "Wheat Sales",
  "amount": 12500,
  "description": "Market sale",
  "date": "2026-01-20T00:00:00Z"
}
```

#### PUT - Update Income
```bash
PUT /api/income
Content-Type: application/json

{
  "incomeId": "INCOME_ID",
  "amount": 13000
}
```

#### DELETE - Delete Income Record
```bash
DELETE /api/income?incomeId=INCOME_ID
```

---

### History API (Crop Planning)
**Base Path:** `/api/history`

#### GET - Fetch Crop Planning History
```bash
GET /api/history?userId=USER_ID
```

**Response:**
```json
{
  "success": true,
  "history": [
    {
      "_id": "ObjectId",
      "userId": "USER_ID",
      "key": "wheat",
      "name": "Wheat",
      "seeds": [
        {
          "name": "HD2967",
          "cost": 1500,
          "effectiveness": 4.5,
          "safety": 4.8,
          "description": "High yield variety",
          "id": "SEED_ID",
          "addedAt": "2026-01-29T00:00:00Z",
          "isCustom": false
        }
      ],
      "locations": [
        {
          "name": "Punjab",
          "region": "North Region",
          "transport": "YES",
          "priceRange": "₹200 - ₹250",
          "avgPrice": 225,
          "volume": "1000 tons",
          "id": "LOC_ID",
          "addedAt": "2026-01-29T00:00:00Z",
          "isCustom": true
        }
      ],
      "addedAt": "2026-01-29T00:00:00Z",
      "createdAt": "2026-01-29T00:00:00Z"
    }
  ]
}
```

#### POST - Create Crop Plan Entry
```bash
POST /api/history
Content-Type: application/json

{
  "userId": "USER_ID",
  "key": "wheat",
  "name": "Wheat",
  "seeds": [],
  "locations": []
}
```

#### PUT - Update Crop Plan (Add Seeds/Locations)
```bash
PUT /api/history
Content-Type: application/json

{
  "userId": "USER_ID",
  "key": "wheat",
  "seeds": [
    {
      "name": "HD2967",
      "cost": 1500,
      "effectiveness": 4.5,
      "safety": 4.8,
      "description": "High yield variety",
      "id": "SEED_ID",
      "addedAt": "2026-01-29T00:00:00Z",
      "isCustom": false
    }
  ],
  "locations": [
    {
      "name": "Punjab",
      "region": "North Region",
      "transport": "YES",
      "priceRange": "₹200 - ₹250",
      "avgPrice": 225,
      "volume": "1000 tons",
      "id": "LOC_ID",
      "addedAt": "2026-01-29T00:00:00Z",
      "isCustom": true
    }
  ]
}
```

#### DELETE - Delete Crop Plan Entry
```bash
DELETE /api/history?userId=USER_ID&key=wheat
```

---

## Error Responses

All endpoints return appropriate error responses:

### 400 Bad Request
```json
{
  "error": "User ID is required"
}
```

### 404 Not Found
```json
{
  "error": "User not found"
}
```

### 409 Conflict
```json
{
  "error": "Email is already in use"
}
```

### 500 Internal Server Error
```json
{
  "error": "Database connection failed"
}
```

---

## Response Headers
All responses include:
```
Content-Type: application/json
```

---

## Rate Limiting (Future Implementation)
- No rate limiting currently implemented
- Recommended: Implement rate limiting in production
- Suggested: 100 requests/minute per user

---

## Pagination (Future Implementation)
- Currently returns all records
- Recommended: Add pagination for large datasets
- Suggested Query Parameters:
  - `page=1` (page number)
  - `limit=20` (records per page)

---

## Code Examples

### JavaScript/Fetch API

#### Fetch User Profile
```javascript
const userId = 'USER_ID';
const response = await fetch(`/api/users?userId=${userId}`);
const data = await response.json();
console.log(data.user);
```

#### Update User Profile
```javascript
const response = await fetch('/api/users', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: 'USER_ID',
    location: 'New Location'
  })
});
const data = await response.json();
```

#### Create Expenditure
```javascript
const response = await fetch('/api/expenditures', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: 'USER_ID',
    category: 'Seeds',
    amount: 2500,
    description: 'Wheat seeds',
    date: new Date().toISOString()
  })
});
const data = await response.json();
```

### React Hook Example
```javascript
import { useState, useEffect } from 'react';

function FarmData() {
  const [farm, setFarm] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFarm = async () => {
      const response = await fetch(`/api/farms?userId=USER_ID`);
      const data = await response.json();
      if (data.success) {
        setFarm(data.farm);
      }
      setLoading(false);
    };
    
    fetchFarm();
  }, []);

  if (loading) return <div>Loading...</div>;
  return <div>{farm?.soilType}</div>;
}
```

---

## Database Indexes (Recommended)

For optimal performance, create these indexes:

```javascript
// users collection
db.users.createIndex({ gmail: 1 }, { unique: true });

// farms collection
db.farms.createIndex({ userId: 1 });

// expenditures collection
db.expenditures.createIndex({ userId: 1 });
db.expenditures.createIndex({ date: -1 });

// income collection
db.income.createIndex({ userId: 1 });
db.income.createIndex({ date: -1 });

// history collection
db.history.createIndex({ userId: 1 });
db.history.createIndex({ userId: 1, key: 1 });
```

---

## Troubleshooting

### Common Issues

**1. "Database connection failed"**
- Check MongoDB URI in .env.local
- Verify MongoDB is running
- Check network connectivity

**2. "User not found"**
- Verify userId is correct
- Check user exists in database
- Ensure user created via login/signup

**3. CORS Errors**
- Add CORS middleware if frontend on different port
- Check Next.js configuration

**4. Duplicate Key Errors**
- Clear database and re-create
- Check unique index constraints

---

## Testing API with cURL

```bash
# Get user profile
curl "http://localhost:3000/api/users?userId=USER_ID"

# Create expenditure
curl -X POST http://localhost:3000/api/expenditures \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "category": "Seeds",
    "amount": 2500,
    "description": "Wheat seeds"
  }'

# Get all expenditures
curl "http://localhost:3000/api/expenditures?userId=USER_ID"

# Delete expenditure
curl -X DELETE "http://localhost:3000/api/expenditures?expenditureId=EXPENSE_ID"
```

---

## Security Notes

### Current Implementation
- User data linked by userId
- Password excluded from responses
- Input validation on all endpoints

### Recommended Enhancements
1. Implement JWT authentication
2. Add rate limiting
3. Validate input types
4. Implement CORS properly
5. Add request logging
6. Hash passwords with bcrypt
7. Add request timeouts
8. Implement data encryption at rest

---

## Performance Considerations

### Query Optimization
- Indexes on userId fields
- Sort by date descending for latest records
- Consider pagination for large result sets

### Caching Strategy
- Cache user profile (1 hour)
- Cache farm data (30 minutes)
- Cache expenditures (15 minutes)
- Invalidate on update

### Database Limits
- Current: No limits
- Recommended: 1GB per user maximum
- Archive old records after 5 years

---

## Changelog

### v1.0 (Current)
- ✅ User API implemented
- ✅ Farms API implemented
- ✅ Expenditures API implemented
- ✅ Sales API implemented
- ✅ Income API implemented
- ✅ History (Crop Planning) API implemented
- ✅ All 9 pages migrated

### v2.0 (Planned)
- JWT authentication
- Rate limiting
- Pagination
- Data export (CSV/PDF)
- Advanced analytics
- Mobile app support

---

**API Version:** 1.0  
**Last Updated:** January 29, 2026  
**Status:** Production Ready
