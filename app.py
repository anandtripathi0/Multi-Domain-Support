from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from datetime import datetime
from dotenv import load_dotenv
import requests
import re
import os

# Load environment variables
load_dotenv()

app = Flask(__name__, static_folder='.')
CORS(app)  # Enable CORS for frontend communication

# In-memory storage (use database in production)
tickets = []
ticket_counter = 1

# AI Configuration
BOB_API_KEY = os.getenv('BOB_API_KEY')
BOB_API_URL = os.getenv('BOB_API_URL', 'https://api.openai.com/v1/chat/completions')

class AITicketResolver:
    """AI-powered ticket resolution using Bob API"""
    
    @staticmethod
    def generate_solution(ticket_data):
        """Generate AI-powered solution for the ticket"""
        if not BOB_API_KEY or BOB_API_KEY == 'your_actual_bob_api_key_here':
            return {
                'ai_solution': 'AI integration not configured. Please add your Bob API key to .env file.',
                'confidence': 0,
                'can_auto_resolve': False
            }
        
        try:
            # Create prompt for AI
            prompt = f"""You are an expert support agent. Analyze this support ticket and provide a helpful solution.

Ticket Details:
- Title: {ticket_data['title']}
- Description: {ticket_data['description']}
- Domain: {ticket_data['domain']}
- Priority: {ticket_data['priority']}
- Customer Email: {ticket_data['email']}

Please provide:
1. A clear, step-by-step solution
2. Any additional recommendations
3. Whether this can be auto-resolved (yes/no)

Be professional, empathetic, and concise."""

            headers = {
                'Authorization': f'Bearer {BOB_API_KEY}',
                'Content-Type': 'application/json'
            }
            
            payload = {
                'model': 'llama-3.3-70b-versatile',  # Groq's fast model (change to 'gpt-3.5-turbo' for OpenAI)
                'messages': [
                    {'role': 'system', 'content': 'You are a helpful support agent providing solutions to customer tickets.'},
                    {'role': 'user', 'content': prompt}
                ],
                'temperature': 0.7,
                'max_tokens': 500
            }
            
            response = requests.post(BOB_API_URL, headers=headers, json=payload, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                ai_response = result['choices'][0]['message']['content']
                
                # Check if can auto-resolve
                can_auto_resolve = 'auto-resolve: yes' in ai_response.lower() or 'can be auto-resolved' in ai_response.lower()
                
                return {
                    'ai_solution': ai_response,
                    'confidence': 0.85,
                    'can_auto_resolve': can_auto_resolve,
                    'model_used': result.get('model', 'unknown')
                }
            else:
                return {
                    'ai_solution': f'AI service error: {response.status_code}',
                    'confidence': 0,
                    'can_auto_resolve': False
                }
                
        except Exception as e:
            return {
                'ai_solution': f'Error generating AI solution: {str(e)}',
                'confidence': 0,
                'can_auto_resolve': False
            }

class TriageSystem:
    """Multi-Domain Support Triage System"""
    
    DOMAINS = {
        'technical': 'Technical Support Team',
        'billing': 'Billing & Finance Team',
        'sales': 'Sales Team',
        'product': 'Product Management Team',
        'security': 'Security & Compliance Team'
    }
    
    RESPONSE_TIMES = {
        'critical': '15 minutes',
        'high': '2 hours',
        'medium': '8 hours',
        'low': '24 hours'
    }
    
    @staticmethod
    def analyze_ticket(ticket_data):
        """Perform comprehensive triage analysis"""
        analysis = {
            'assigned_team': TriageSystem.get_assigned_team(ticket_data['domain']),
            'estimated_response_time': TriageSystem.RESPONSE_TIMES.get(ticket_data['priority'], '24 hours'),
            'suggested_actions': TriageSystem.get_suggested_actions(ticket_data),
            'risk_level': TriageSystem.calculate_risk_level(ticket_data),
            'automation_possible': TriageSystem.check_automation(ticket_data),
            'sentiment': TriageSystem.analyze_sentiment(ticket_data['description']),
            'keywords': TriageSystem.extract_keywords(ticket_data['description'])
        }
        return analysis
    
    @staticmethod
    def get_assigned_team(domain):
        """Assign team based on domain"""
        return TriageSystem.DOMAINS.get(domain, 'General Support Team')
    
    @staticmethod
    def get_suggested_actions(ticket):
        """Generate suggested actions based on ticket properties"""
        actions = []
        
        # Priority-based actions
        if ticket['priority'] in ['critical', 'high']:
            actions.append('Immediate escalation required')
            actions.append('Notify team lead')
            actions.append('Set up monitoring')
        
        # Domain-specific actions
        if ticket['domain'] == 'security':
            actions.extend([
                'Security audit required',
                'Log incident in security system',
                'Notify security team immediately'
            ])
        elif ticket['domain'] == 'billing':
            actions.extend([
                'Verify payment records',
                'Check account status',
                'Review transaction history'
            ])
        elif ticket['domain'] == 'technical':
            actions.extend([
                'Check system logs',
                'Reproduce the issue',
                'Gather diagnostic information'
            ])
        
        # Tag-based actions
        tags = ticket.get('tags', [])
        if any('bug' in tag.lower() for tag in tags):
            actions.extend([
                'Create bug report',
                'Assign to development team'
            ])
        
        if any('urgent' in tag.lower() for tag in tags):
            actions.append('Fast-track processing')
        
        # Default actions
        if not actions:
            actions.extend([
                'Standard support workflow',
                'Gather additional information',
                'Contact customer for clarification'
            ])
        
        return actions
    
    @staticmethod
    def calculate_risk_level(ticket):
        """Calculate risk level based on multiple factors"""
        risk_score = 0
        
        # Priority weight
        priority_weights = {
            'critical': 40,
            'high': 30,
            'medium': 20,
            'low': 10
        }
        risk_score += priority_weights.get(ticket['priority'], 10)
        
        # Domain weight
        domain_weights = {
            'security': 30,
            'billing': 20,
            'technical': 15,
            'product': 10,
            'sales': 5
        }
        risk_score += domain_weights.get(ticket['domain'], 5)
        
        # Tags weight
        high_risk_tags = ['urgent', 'critical', 'security', 'data-loss', 'outage', 'breach']
        tags = ticket.get('tags', [])
        for tag in tags:
            if any(risk_tag in tag.lower() for risk_tag in high_risk_tags):
                risk_score += 10
        
        # Description analysis
        description = ticket['description'].lower()
        risk_keywords = ['crash', 'down', 'not working', 'error', 'failed', 'broken', 'urgent']
        risk_score += sum(5 for keyword in risk_keywords if keyword in description)
        
        # Determine risk level
        if risk_score >= 60:
            return 'High Risk'
        elif risk_score >= 40:
            return 'Medium Risk'
        else:
            return 'Low Risk'
    
    @staticmethod
    def check_automation(ticket):
        """Check if ticket can be automated"""
        automation_keywords = [
            'password', 'reset', 'invoice', 'receipt', 'status', 
            'tracking', 'balance', 'statement', 'confirmation'
        ]
        description = ticket['description'].lower()
        return any(keyword in description for keyword in automation_keywords)
    
    @staticmethod
    def analyze_sentiment(text):
        """Simple sentiment analysis"""
        positive_words = ['thank', 'please', 'appreciate', 'great', 'good', 'excellent']
        negative_words = ['angry', 'frustrated', 'terrible', 'awful', 'worst', 'hate', 'disappointed']
        
        text_lower = text.lower()
        positive_count = sum(1 for word in positive_words if word in text_lower)
        negative_count = sum(1 for word in negative_words if word in text_lower)
        
        if negative_count > positive_count:
            return 'Negative'
        elif positive_count > negative_count:
            return 'Positive'
        else:
            return 'Neutral'
    
    @staticmethod
    def extract_keywords(text):
        """Extract important keywords from text"""
        # Remove common words
        common_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'is', 'are', 'was', 'were'}
        words = re.findall(r'\b\w+\b', text.lower())
        keywords = [word for word in words if word not in common_words and len(word) > 3]
        # Return top 5 most frequent keywords
        from collections import Counter
        return [word for word, count in Counter(keywords).most_common(5)]


@app.route('/api/tickets', methods=['POST'])
def create_ticket():
    """Create a new support ticket"""
    global ticket_counter
    
    try:
        data = request.json
        
        # Validate required fields
        required_fields = ['title', 'description', 'domain', 'priority', 'email']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Create ticket with enhanced tracking
        created_at = datetime.utcnow()
        ticket = {
            'id': f'TKT-{str(ticket_counter).zfill(5)}',
            'title': data['title'],
            'description': data['description'],
            'domain': data['domain'],
            'priority': data['priority'],
            'email': data['email'],
            'tags': data.get('tags', []),
            'timestamp': created_at.isoformat(),
            'status': 'open',
            'created_at': created_at.isoformat(),
            'updated_at': created_at.isoformat(),
            'resolved_at': None,
            'resolution_notes': None
        }
        
        # Perform triage analysis
        analysis = TriageSystem.analyze_ticket(ticket)
        ticket.update(analysis)
        
        # Calculate deadline based on response time
        response_times = {
            'critical': 15,  # minutes
            'high': 120,     # minutes (2 hours)
            'medium': 480,   # minutes (8 hours)
            'low': 1440      # minutes (24 hours)
        }
        minutes = response_times.get(ticket['priority'], 1440)
        from datetime import timedelta
        deadline = created_at + timedelta(minutes=minutes)
        ticket['deadline'] = deadline.isoformat()
        ticket['response_time_minutes'] = minutes
        
        # Generate AI-powered solution
        ai_solution = AITicketResolver.generate_solution(ticket)
        ticket.update(ai_solution)
        
        # Store ticket
        tickets.append(ticket)
        ticket_counter += 1
        
        return jsonify({
            'success': True,
            'ticket': ticket,
            'message': 'Ticket created successfully with AI-powered solution'
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/tickets', methods=['GET'])
def get_tickets():
    """Get all tickets"""
    try:
        # Sort by priority and timestamp
        priority_order = {'critical': 0, 'high': 1, 'medium': 2, 'low': 3}
        sorted_tickets = sorted(
            tickets,
            key=lambda t: (priority_order.get(t['priority'], 4), t['timestamp']),
            reverse=True
        )
        return jsonify({
            'success': True,
            'tickets': sorted_tickets,
            'count': len(tickets)
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/tickets/<ticket_id>', methods=['GET'])
def get_ticket(ticket_id):
    """Get a specific ticket"""
    try:
        ticket = next((t for t in tickets if t['id'] == ticket_id), None)
        if ticket:
            # Calculate time remaining
            if ticket['status'] == 'open':
                deadline = datetime.fromisoformat(ticket['deadline'])
                now = datetime.utcnow()
                time_remaining = deadline - now
                ticket['time_remaining_minutes'] = max(0, int(time_remaining.total_seconds() / 60))
                ticket['is_overdue'] = time_remaining.total_seconds() < 0
            
            return jsonify({
                'success': True,
                'ticket': ticket
            }), 200
        else:
            return jsonify({'error': 'Ticket not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/tickets/<ticket_id>/resolve', methods=['POST'])
def resolve_ticket(ticket_id):
    """Mark a ticket as resolved"""
    try:
        ticket = next((t for t in tickets if t['id'] == ticket_id), None)
        if not ticket:
            return jsonify({'error': 'Ticket not found'}), 404
        
        data = request.json
        resolution_notes = data.get('resolution_notes', 'Ticket resolved')
        
        ticket['status'] = 'resolved'
        ticket['resolved_at'] = datetime.utcnow().isoformat()
        ticket['updated_at'] = datetime.utcnow().isoformat()
        ticket['resolution_notes'] = resolution_notes
        
        return jsonify({
            'success': True,
            'message': 'Ticket resolved successfully',
            'ticket': ticket
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/tickets/<ticket_id>/status', methods=['PATCH'])
def update_ticket_status(ticket_id):
    """Update ticket status"""
    try:
        ticket = next((t for t in tickets if t['id'] == ticket_id), None)
        if not ticket:
            return jsonify({'error': 'Ticket not found'}), 404
        
        data = request.json
        new_status = data.get('status')
        
        valid_statuses = ['open', 'in_progress', 'waiting', 'resolved', 'closed']
        if new_status not in valid_statuses:
            return jsonify({'error': f'Invalid status. Must be one of: {valid_statuses}'}), 400
        
        ticket['status'] = new_status
        ticket['updated_at'] = datetime.utcnow().isoformat()
        
        if new_status == 'resolved' and not ticket.get('resolved_at'):
            ticket['resolved_at'] = datetime.utcnow().isoformat()
        
        return jsonify({
            'success': True,
            'message': f'Ticket status updated to {new_status}',
            'ticket': ticket
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get ticket statistics"""
    try:
        stats = {
            'total': len(tickets),
            'by_priority': {
                'critical': len([t for t in tickets if t['priority'] == 'critical']),
                'high': len([t for t in tickets if t['priority'] == 'high']),
                'medium': len([t for t in tickets if t['priority'] == 'medium']),
                'low': len([t for t in tickets if t['priority'] == 'low'])
            },
            'by_domain': {},
            'by_status': {
                'open': len([t for t in tickets if t['status'] == 'open']),
                'closed': len([t for t in tickets if t['status'] == 'closed'])
            }
        }
        
        # Count by domain
        for domain in TriageSystem.DOMAINS.keys():
            stats['by_domain'][domain] = len([t for t in tickets if t['domain'] == domain])
        
        return jsonify({
            'success': True,
            'stats': stats
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/')
def serve_index():
    """Serve the main HTML page"""
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    """Serve static files (CSS, JS, etc.)"""
    if os.path.exists(path):
        return send_from_directory('.', path)
    return jsonify({'error': 'File not found'}), 404

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Multi-Domain Support Triage System',
        'version': '1.0.0'
    }), 200


if __name__ == '__main__':
    # Get port from environment variable (for deployment platforms)
    port = int(os.environ.get('PORT', 5000))
    # Get debug mode from environment (False in production)
    debug = os.environ.get('DEBUG', 'False').lower() == 'true'
    
    print("=" * 60)
    print("Multi-Domain Support Triage System Starting...")
    print(f"Server running on port: {port}")
    print("=" * 60)
    
    app.run(debug=debug, host='0.0.0.0', port=port)
