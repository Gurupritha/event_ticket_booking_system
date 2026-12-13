# Test report

## backend
```

> backend@1.0.0 test
> jest --coverage --verbose

PASS tests/bookings.test.js
  booking
    ✓ stores a complete record and reduces seats (90 ms)
    ✓ allows booking every remaining seat (30 ms)
    ✓ rejects 0 tickets without changing seats (32 ms)
    ✓ rejects -1 tickets without changing seats (29 ms)
    ✓ rejects 1.5 tickets without changing seats (36 ms)
    ✓ rejects "2" tickets without changing seats (24 ms)
    ✓ rejects null tickets without changing seats (23 ms)
    ✓ rejects 11 tickets without changing seats (33 ms)
    ✓ rejects an event that has started (27 ms)
    ✓ returns 404 for an unknown event (22 ms)
    ✓ keeps the price paid after the event price changes (31 ms)
    ✓ shows each user only their own bookings (37 ms)
  cancelling
    ✓ marks the booking cancelled and returns the seats (31 ms)
    ✓ cannot be done twice (32 ms)
    ✓ is only allowed for the owner, even against admins (32 ms)
    ✓ is refused once the event has started (27 ms)
    ✓ returns 404 for an unknown booking (24 ms)
    ✓ blocks deleting an event with confirmed bookings, but not cancelled ones (37 ms)

PASS tests/auth.test.js
  POST /api/auth/register
    ✓ creates a normal user without exposing the password (139 ms)
    ✓ rejects invalid input {"name":" "} (5 ms)
    ✓ rejects invalid input {"email":"not-an-email"} (4 ms)
    ✓ rejects invalid input {"password":"short"} (17 ms)
    ✓ rejects invalid input {"password":12345678} (7 ms)
    ✓ rejects a duplicate email regardless of case (99 ms)
  POST /api/auth/login
    ✓ returns a token for valid credentials (174 ms)
    ✓ rejects a wrong password (177 ms)
    ✓ answers malformed JSON with 400 (6 ms)

PASS tests/events.test.js
  access control
    ✓ requires a token (121 ms)
    ✓ rejects a tampered token (14 ms)
    ✓ forbids normal users from creating, updating, deleting and adding seats (20 ms)
  creating events
    ✓ returns the stored event (22 ms)
    ✓ rejects a duplicate event code, ignoring case (22 ms)
    ✓ rejects {"code":""} (13 ms)
    ✓ rejects {"name":""} (13 ms)
    ✓ rejects {"venue":" "} (14 ms)
    ✓ rejects {"category":"party"} (13 ms)
    ✓ rejects {"startsAt":"soon"} (13 ms)
    ✓ rejects {"price":-1} (12 ms)
    ✓ rejects {"price":"10"} (13 ms)
    ✓ rejects {"seatsAvailable":1.5} (13 ms)
    ✓ rejects {"seatsAvailable":-1} (13 ms)
  listing events
    ✓ shows only upcoming events, soonest first (20 ms)
  updating and deleting
    ✓ updates an event, keeping its own code (23 ms)
    ✓ rejects changing the code to one already used (19 ms)
    ✓ returns 404 for unknown events (21 ms)
    ✓ deletes an event and frees its code (24 ms)
  POST /api/events/:id/add-seats
    ✓ increases the seats available (19 ms)
    ✓ rejects 0 (23 ms)
    ✓ rejects -5 (20 ms)
    ✓ rejects 1.5 (25 ms)
    ✓ rejects "3" (18 ms)
    ✓ rejects undefined (18 ms)

PASS tests/search.test.js
  GET /api/events/search
    ✓ filters by {"name":"rock"} (4 ms)
    ✓ filters by {"venue":"park"} (2 ms)
    ✓ filters by {"category":"theatre"} (3 ms)
    ✓ filters by {"from":"2027-02-15","to":"2027-03-01"} (2 ms)
    ✓ filters by {"minPrice":"300","maxPrice":"1000"} (2 ms)
    ✓ filters by {"name":"%"} (2 ms)
    ✓ filters by {"name":"rock","category":"conference"} (2 ms)
    ✓ filters by {} (2 ms)
    ✓ rejects {"minPrice":"abc"} (2 ms)
    ✓ rejects {"from":"yesterday"} (2 ms)

PASS tests/seed.test.js
  ✓ seeds one admin and future sample events only once (3 ms)

--------------------|---------|----------|---------|---------|-------------------
File                | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
--------------------|---------|----------|---------|---------|-------------------
All files           |   98.47 |    88.11 |   96.55 |   99.54 |                   
 src                |   96.22 |    85.45 |    87.5 |    98.9 |                   
  app.js            |   86.66 |    44.44 |      50 |   96.29 | 12                
  db.js             |     100 |      100 |     100 |     100 |                   
  errors.js         |     100 |      100 |     100 |     100 |                   
  middleware.js     |     100 |      100 |     100 |     100 |                   
  seed.js           |     100 |    85.71 |     100 |     100 | 12                
  validation.js     |     100 |    93.93 |     100 |     100 | 17,55             
 src/routes         |     100 |      100 |     100 |     100 |                   
  auth.js           |     100 |      100 |     100 |     100 |                   
  bookings.js       |     100 |      100 |     100 |     100 |                   
  events.js         |     100 |      100 |     100 |     100 |                   
 src/services       |     100 |    90.69 |     100 |     100 |                   
  authService.js    |     100 |    80.95 |     100 |     100 | 7-13,31,44        
  bookingService.js |     100 |      100 |     100 |     100 |                   
  eventService.js   |     100 |      100 |     100 |     100 |                   
 tests              |     100 |      100 |     100 |     100 |                   
  helpers.js        |     100 |      100 |     100 |     100 |                   
--------------------|---------|----------|---------|---------|-------------------
Test Suites: 5 passed, 5 total
Tests:       63 passed, 63 total
Snapshots:   0 total
Time:        3.649 s
Ran all test suites.
```

## frontend
```

> test
> vitest run


 RUN  v5.1.2 /home/claude/kata/frontend

 ✓ src/components/components.test.jsx (5 tests) 195ms

 Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  13:18:37
   Duration  1.21s (environment 58%, import 19%, tests 19%, transform 4%)

```
