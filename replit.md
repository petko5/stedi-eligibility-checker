# STEDI Healthcare Eligibility Checker

## Overview
A web application for checking healthcare eligibility via the STEDI Medical Network API. Users fill in patient information (memberId, dateOfBirth, firstName, lastName) and submit to get coverage details displayed in both a visual dashboard and raw JSON code view.

## Architecture
- **Frontend**: React + TypeScript with Shadcn UI components, Tailwind CSS
- **Backend**: Express.js proxy route to STEDI API
- **No database**: Stateless API tool

## Key Files
- `shared/schema.ts` - TypeScript types for STEDI request/response, service type code mappings, benefit code mappings
- `client/src/pages/home.tsx` - Main page with eligibility form, response dashboard, and code view toggle
- `client/src/App.tsx` - App router
- `server/routes.ts` - `/api/eligibility` POST endpoint that proxies to STEDI API

## API
- `POST /api/eligibility` - Accepts eligibility request, forwards to STEDI healthcare API at `https://healthcare.us.stedi.com/2024-04-01/change/medicalnetwork/eligibility/v3`

## Environment
- `STEDI_API_KEY` - Required secret for authenticating with STEDI API

## Frontend Features
- Form fields: firstName, lastName, memberId, dateOfBirth
- Expandable provider settings: NPI, organization name, trading partner service ID, service type
- Response display with toggle between code view (JSON) and visual dashboard
- Dashboard shows: subscriber info, payer info, plan dates, plan status, benefits table with filtering by network
- Benefits table columns: Benefit Type (code), Coverage Level, Service Types, Amount/Percent, Network status
