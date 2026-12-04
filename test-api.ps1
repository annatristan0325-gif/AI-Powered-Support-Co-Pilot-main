# Test Python Backend API
$baseUrl = "https://ai-powered-support-co-pilot-yl5c.onrender.com"

Write-Host "=== Testing Health Endpoint ===" -ForegroundColor Green
try {
    $healthResponse = Invoke-RestMethod -Uri "$baseUrl/health" -Method GET
    Write-Host "Health Check: " -NoNewline
    Write-Host "SUCCESS" -ForegroundColor Green
    Write-Host "Response: $($healthResponse | ConvertTo-Json)" -ForegroundColor Cyan
} catch {
    Write-Host "Health Check: FAILED" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Testing Process Ticket Endpoint ===" -ForegroundColor Green

# Test 1: Technical issue with negative sentiment
Write-Host "`nTest 1: Technical issue (negative sentiment)" -ForegroundColor Yellow
$test1 = @{
    description = "The app keeps crashing when I try to save my work. This is very frustrating!"
} | ConvertTo-Json

try {
    $response1 = Invoke-RestMethod -Uri "$baseUrl/process-ticket" -Method POST -Body $test1 -ContentType "application/json"
    Write-Host "SUCCESS" -ForegroundColor Green
    Write-Host "Category: $($response1.category)" -ForegroundColor Cyan
    Write-Host "Sentiment: $($response1.sentiment)" -ForegroundColor Cyan
    Write-Host "Full Response: $($response1 | ConvertTo-Json)" -ForegroundColor Gray
} catch {
    Write-Host "FAILED" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
}

# Test 2: Billing question with neutral sentiment
Write-Host "`nTest 2: Billing question (neutral sentiment)" -ForegroundColor Yellow
$test2 = @{
    description = "I would like to know about the pricing plans for the premium subscription"
} | ConvertTo-Json

try {
    $response2 = Invoke-RestMethod -Uri "$baseUrl/process-ticket" -Method POST -Body $test2 -ContentType "application/json"
    Write-Host "SUCCESS" -ForegroundColor Green
    Write-Host "Category: $($response2.category)" -ForegroundColor Cyan
    Write-Host "Sentiment: $($response2.sentiment)" -ForegroundColor Cyan
    Write-Host "Full Response: $($response2 | ConvertTo-Json)" -ForegroundColor Gray
} catch {
    Write-Host "FAILED" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Sales inquiry with positive sentiment
Write-Host "`nTest 3: Sales inquiry (positive sentiment)" -ForegroundColor Yellow
$test3 = @{
    description = "I love your product! Can you tell me more about the enterprise features?"
} | ConvertTo-Json

try {
    $response3 = Invoke-RestMethod -Uri "$baseUrl/process-ticket" -Method POST -Body $test3 -ContentType "application/json"
    Write-Host "SUCCESS" -ForegroundColor Green
    Write-Host "Category: $($response3.category)" -ForegroundColor Cyan
    Write-Host "Sentiment: $($response3.sentiment)" -ForegroundColor Cyan
    Write-Host "Full Response: $($response3 | ConvertTo-Json)" -ForegroundColor Gray
} catch {
    Write-Host "FAILED" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: With ticket_id (for Supabase integration)
Write-Host "`nTest 4: With ticket_id (Supabase integration)" -ForegroundColor Yellow
$test4 = @{
    ticket_id = "123e4567-e89b-12d3-a456-426614174000"
    description = "My payment was charged twice. Please refund the duplicate charge."
} | ConvertTo-Json

try {
    $response4 = Invoke-RestMethod -Uri "$baseUrl/process-ticket" -Method POST -Body $test4 -ContentType "application/json"
    Write-Host "SUCCESS" -ForegroundColor Green
    Write-Host "Category: $($response4.category)" -ForegroundColor Cyan
    Write-Host "Sentiment: $($response4.sentiment)" -ForegroundColor Cyan
    Write-Host "Full Response: $($response4 | ConvertTo-Json)" -ForegroundColor Gray
} catch {
    Write-Host "FAILED" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== All Tests Complete ===" -ForegroundColor Green
