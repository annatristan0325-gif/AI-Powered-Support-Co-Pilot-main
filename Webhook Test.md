Invoke-RestMethod -Method POST `
  -Uri "https://james9499.app.n8n.cloud/webhook-test/ticket-process" `
  -ContentType "application/json" `
  -Body '{"description":"The app keeps crashing and I am angry"}'