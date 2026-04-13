# Fixed Bin Assignment Workflow - Complete Process Memory

## Overview
This document captures the complete workflow for the Fixed Bin Assignment feature in the DSM iHealth system.

---

## Complete User Journey

### Initial Request
**User Input**: "Change fixed bin assignment for product TG 21"

### Step 1: Information Gathering
**AI Action**: Identifies missing required information
- Asks for: Storage type and section

**User Response**: Provides correct information
- Storage type: [specific type]
- Storage section: [specific section]

**AI Analysis**:
- Identifies this as a complex task
- Suggests creating a Space for better context and visibility

### Step 2: Space Creation
**AI Suggestion**: "I would suggest creating a space for that"

**User Action**: Creates a Space

**Space Content Displayed**:
- Product TG21 current fixed bin information
- Weekly sales information
- Sales forecast data
- Related contextual data

### Step 3: Historical Data Analysis
**User Request**: "I want to see sales data for the past 6 months; it will be helpful to see the trend as well."

**AI Action**:
- Generates a trends chart (line chart showing 6-month sales history)
- Asks user to confirm if information is complete to proceed with bin analysis

**User Confirmation**: Approves to proceed

### Step 4: Fixed Bin Analysis & Recommendation
**AI Action**:
- Starts the analysis process
- Generates "New Fixed Bin Analysis Result" table inside Space View
- Proposes multiple bin options with analysis data
- Asks user to select one option

**User Action**: Selects one bin from the proposed options

**AI Action**: Updates the bin assignment in the system

### Step 5: Recurring Job Setup
**AI Insight**: Identifies this as a routine analysis task

**AI Suggestion**:
- Proposes setting up a recurring job: "Weekly Fixed Bin Analysis Job"
- Suggests data/aspects to monitor:
  - Current bin utilization
  - Sales trends
  - Forecast accuracy
  - [other metrics]

**User Input**: Adds additional factors to monitor:
- Seasonal factors
- Major sales campaign factors
- Number of open Warehouse Tasks (WTs)

**AI Action**:
- Sets up the weekly job with specified parameters
- Asks user to activate the job

**User Action**: Activates the job

### Step 6: Recurring Job Execution & Notification
**Trigger**: Next Monday (after job execution)

**AI Action**:
- Runs weekly fixed bin analysis
- Detects anomaly/issue requiring attention
- Pushes notification to user

**Notification Content**:
- Analysis summary
- Issue description
- Proposed solutions
- Action options

**User Options**:
1. Create Investigation Space - Deep dive into the issue
2. Apply Suggested Fix - Accept AI's recommendation
3. Show Details - View more information

---

## System Components Involved

### 1. Chat Interface
- Initial conversation
- Information gathering
- Confirmation dialogs

### 2. Space View
- Product information display
- Sales data visualization
- Fixed bin analysis table
- Interactive data cards

### 3. Job Management System
- Job creation
- Job configuration
- Job scheduling
- Job activation

### 4. Notification System
- Push notifications
- Analysis results delivery
- Action prompts

---

## Data Elements

### Product Information
- Product ID (e.g., TG 21)
- Current fixed bin assignment
- Storage type
- Storage section

### Sales Data
- Weekly sales
- Historical sales (6 months)
- Sales forecast
- Sales trends

### Analysis Factors
- Bin capacity
- Utilization rate
- Seasonal factors
- Sales campaign impacts
- Open Warehouse Tasks (WTs)

### Job Configuration
- Frequency: Weekly
- Execution day: Monday
- Monitoring aspects: Customizable
- Alert threshold: Configurable

---

## User Actions Summary

1. ✅ Provides product ID
2. ✅ Provides storage type and section
3. ✅ Creates Space
4. ✅ Requests historical data
5. ✅ Confirms data completeness
6. ✅ Selects recommended bin
7. ✅ Adds monitoring factors
8. ✅ Activates recurring job
9. ✅ Reviews weekly notifications
10. ✅ Takes action on alerts

---

## AI Agent Actions Summary

1. ✅ Identifies missing information
2. ✅ Suggests Space creation
3. ✅ Populates Space with contextual data
4. ✅ Generates sales trends visualization
5. ✅ Performs bin analysis
6. ✅ Proposes bin options
7. ✅ Updates system with selected bin
8. ✅ Suggests recurring job setup
9. ✅ Configures and schedules job
10. ✅ Executes weekly analysis
11. ✅ Sends notifications with results

---

## Current Implementation Status

### ✅ Implemented Features
- Chat-based conversation flow
- Space creation and visualization
- Sales data display
- Fixed bin analysis table (UI)
- Job setup workflow (UI)
- Push notification system
- Action buttons (Create Space, Apply Fix, Show Details)

### 🚧 Pending Features
- Backend integration for actual bin updates
- Real job scheduling system
- Historical data fetching from SAP
- Real-time analysis engine

---

## Key Design Decisions

1. **Space-based Workflow**: Complex tasks use dedicated Spaces for better context
2. **Progressive Disclosure**: Information revealed step-by-step based on user needs
3. **Proactive Suggestions**: AI suggests next steps (Space creation, Job setup)
4. **User Control**: User confirms actions before system changes
5. **Recurring Automation**: One-time tasks can become automated jobs

---

**Last Updated**: 2026-04-12
**Version**: 1.0
**Status**: Active Development
