# 🎯 Multi-Domain Support Triage Challenge

An intelligent ticket routing and prioritization system that automatically analyzes support tickets across multiple domains and assigns them to appropriate teams with risk assessment and automation detection.

## 🌟 Features

- **Multi-Domain Support**: Technical, Billing, Sales, Product, and Security domains
- **Intelligent Triage**: Automatic ticket analysis and team assignment
- **Priority Management**: Critical, High, Medium, and Low priority levels
- **Risk Assessment**: Calculates risk levels based on multiple factors
- **Automation Detection**: Identifies tickets that can be automated
- **Sentiment Analysis**: Analyzes customer sentiment from ticket descriptions
- **Real-time Dashboard**: Live statistics and ticket tracking
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Local Storage**: Persists tickets in browser (frontend-only mode)
- **REST API**: Full backend API for ticket management (optional)

## 📁 Project Structure

```
team-bob/
├── index.html          # Main HTML structure
├── style.css           # Styling and responsive design
├── script.js           # Frontend logic and interactivity
├── app.py              # Python Flask backend API (optional)
├── requirements.txt    # Python dependencies
├── mian.py            # Original simple Python script
└── README.md          # This file
```

## 🚀 Quick Start

### Option 1: Frontend Only (No Backend Required)

1. Simply open `index.html` in your web browser
2. The application will work with local storage
3. All data is stored in your browser

### Option 2: With Python Backend

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Start the Flask server:**
   ```bash
   python app.py
   ```
   The API will run on `http://localhost:5000`

3. **Update JavaScript to use API:**
   Modify `script.js` to make API calls to the backend instead of using local storage

4. **Open the frontend:**
   Open `index.html` in your browser or serve it with a local server:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`

## 🎨 Features Breakdown

### Triage Analysis
- **Assigned Team**: Automatically routes to the correct department
- **Response Time**: Estimates based on priority level
- **Suggested Actions**: Context-aware action recommendations
- **Risk Level**: Calculated from priority, domain, tags, and content
- **Automation Possible**: Detects if ticket can be auto-resolved
- **Sentiment Analysis**: Identifies customer mood (Positive/Neutral/Negative)
- **Keyword Extraction**: Identifies key terms from description

### Priority Levels
- **Critical**: 15-minute response time
- **High**: 2-hour response time
- **Medium**: 8-hour response time
- **Low**: 24-hour response time

### Supported Domains
- **Technical Support**: System issues, bugs, technical problems
- **Billing & Payments**: Payment issues, invoices, refunds
- **Sales**: Product inquiries, quotes, demos
- **Product Features**: Feature requests, product questions
- **Security**: Security incidents, data breaches, compliance

## 🔧 API Endpoints (Backend)

### Create Ticket
```http
POST /api/tickets
Content-Type: application/json

{
  "title": "Cannot login to account",
  "description": "Getting error when trying to login",
  "domain": "technical",
  "priority": "high",
  "email": "customer@example.com",
  "tags": ["login", "urgent"]
}
```

### Get All Tickets
```http
GET /api/tickets
```

### Get Specific Ticket
```http
GET /api/tickets/{ticket_id}
```

### Get Statistics
```http
GET /api/stats
```

### Health Check
```http
GET /api/health
```

## 💡 Usage Examples

### Submit a Ticket
1. Fill in the ticket form with title, description, domain, and priority
2. Add customer email
3. Optionally add tags (comma-separated)
4. Click "Submit Ticket"
5. View the triage analysis results

### View Dashboard
- See real-time statistics for all priority levels
- View all active tickets sorted by priority
- Track ticket counts by priority level

## 🎯 Triage Logic

The system uses multiple factors to analyze tickets:

1. **Priority Weight**: Critical (40), High (30), Medium (20), Low (10)
2. **Domain Weight**: Security (30), Billing (20), Technical (15), etc.
3. **Tag Analysis**: High-risk tags add to risk score
4. **Content Analysis**: Keywords in description affect risk level
5. **Automation Detection**: Checks for automatable keywords

## 🔒 Security Considerations

- Input validation on all form fields
- Email format validation
- XSS prevention through proper escaping
- CORS enabled for API (configure for production)
- No sensitive data stored in local storage

## 🌐 Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📝 Customization

### Add New Domains
Edit the domain options in `index.html` and update the team mapping in `script.js` or `app.py`

### Modify Priority Levels
Update the priority options and response times in both frontend and backend

### Change Styling
Modify `style.css` to customize colors, fonts, and layout

### Extend Triage Logic
Add new analysis factors in the `performTriage()` function (frontend) or `TriageSystem` class (backend)

## 🐛 Troubleshooting

**Tickets not persisting:**
- Check browser local storage is enabled
- Clear browser cache and reload

**Backend not connecting:**
- Ensure Flask is running on port 5000
- Check CORS settings
- Verify API endpoint URLs

**Styling issues:**
- Clear browser cache
- Check CSS file is loaded
- Verify no console errors

## 📈 Future Enhancements

- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] User authentication and authorization
- [ ] Email notifications
- [ ] Advanced analytics and reporting
- [ ] Machine learning for better triage
- [ ] Integration with ticketing systems (Zendesk, Jira)
- [ ] Multi-language support
- [ ] Export tickets to CSV/PDF
- [ ] Ticket assignment to specific agents
- [ ] SLA tracking and alerts

## 👨‍💻 Development

Built with:
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Python, Flask
- **Storage**: LocalStorage (frontend) / In-memory (backend demo)

## 📄 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Feel free to fork, modify, and submit pull requests!

---

**Made with ❤️ for efficient support ticket management**