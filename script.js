// Ticket storage
let tickets = [];
let ticketIdCounter = 1;

// DOM Elements
const triageForm = document.getElementById('triageForm');
const triageResults = document.getElementById('triageResults');
const triageOutput = document.getElementById('triageOutput');
const ticketsList = document.getElementById('ticketsList');

// Stats counters
const criticalCount = document.getElementById('criticalCount');
const highCount = document.getElementById('highCount');
const mediumCount = document.getElementById('mediumCount');
const lowCount = document.getElementById('lowCount');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTicketsFromStorage();
    updateDashboard();
});

// Form submission handler
triageForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = {
        id: `TKT-${String(ticketIdCounter).padStart(5, '0')}`,
        title: document.getElementById('ticketTitle').value,
        description: document.getElementById('ticketDescription').value,
        domain: document.getElementById('domain').value,
        priority: document.getElementById('priority').value,
        email: document.getElementById('customerEmail').value,
        tags: document.getElementById('tags').value.split(',').map(tag => tag.trim()).filter(tag => tag),
        timestamp: new Date().toISOString(),
        status: 'open'
    };

    // Perform triage analysis
    const triageAnalysis = performTriage(formData);
    
    // Add ticket to storage
    tickets.push({...formData, ...triageAnalysis});
    ticketIdCounter++;
    
    // Save to localStorage
    saveTicketsToStorage();
    
    // Display triage results
    displayTriageResults(formData, triageAnalysis);
    
    // Update dashboard
    updateDashboard();
    
    // Reset form
    triageForm.reset();
    
    // Scroll to results
    triageResults.scrollIntoView({ behavior: 'smooth' });
});

// Triage logic
function performTriage(ticket) {
    const analysis = {
        assignedTeam: getAssignedTeam(ticket.domain),
        estimatedResponseTime: getResponseTime(ticket.priority),
        suggestedActions: getSuggestedActions(ticket),
        riskLevel: calculateRiskLevel(ticket),
        automationPossible: checkAutomation(ticket)
    };
    
    return analysis;
}

function getAssignedTeam(domain) {
    const teams = {
        'technical': 'Technical Support Team',
        'billing': 'Billing & Finance Team',
        'sales': 'Sales Team',
        'product': 'Product Management Team',
        'security': 'Security & Compliance Team'
    };
    return teams[domain] || 'General Support Team';
}

function getResponseTime(priority) {
    const times = {
        'critical': '15 minutes',
        'high': '2 hours',
        'medium': '8 hours',
        'low': '24 hours'
    };
    return times[priority] || '24 hours';
}

function getSuggestedActions(ticket) {
    const actions = [];
    
    if (ticket.priority === 'critical' || ticket.priority === 'high') {
        actions.push('Immediate escalation required');
        actions.push('Notify team lead');
    }
    
    if (ticket.domain === 'security') {
        actions.push('Security audit required');
        actions.push('Log incident in security system');
    }
    
    if (ticket.domain === 'billing') {
        actions.push('Verify payment records');
        actions.push('Check account status');
    }
    
    if (ticket.tags.some(tag => tag.toLowerCase().includes('bug'))) {
        actions.push('Create bug report');
        actions.push('Assign to development team');
    }
    
    if (actions.length === 0) {
        actions.push('Standard support workflow');
        actions.push('Gather additional information');
    }
    
    return actions;
}

function calculateRiskLevel(ticket) {
    let riskScore = 0;
    
    // Priority weight
    const priorityWeights = {
        'critical': 40,
        'high': 30,
        'medium': 20,
        'low': 10
    };
    riskScore += priorityWeights[ticket.priority] || 10;
    
    // Domain weight
    if (ticket.domain === 'security') riskScore += 30;
    if (ticket.domain === 'billing') riskScore += 20;
    
    // Tags weight
    const highRiskTags = ['urgent', 'critical', 'security', 'data-loss', 'outage'];
    ticket.tags.forEach(tag => {
        if (highRiskTags.some(riskTag => tag.toLowerCase().includes(riskTag))) {
            riskScore += 10;
        }
    });
    
    if (riskScore >= 60) return 'High Risk';
    if (riskScore >= 40) return 'Medium Risk';
    return 'Low Risk';
}

function checkAutomation(ticket) {
    const automationKeywords = ['password', 'reset', 'invoice', 'receipt', 'status', 'tracking'];
    const description = ticket.description.toLowerCase();
    
    return automationKeywords.some(keyword => description.includes(keyword));
}

// Display triage results
function displayTriageResults(ticket, analysis) {
    triageResults.style.display = 'block';
    
    // Calculate time remaining
    const deadline = new Date(ticket.deadline || ticket.timestamp);
    const now = new Date();
    const timeRemaining = Math.max(0, Math.floor((deadline - now) / 60000)); // minutes
    const isOverdue = timeRemaining === 0 && ticket.status === 'open';
    
    triageOutput.innerHTML = `
        <div class="triage-info">
            <h3>Ticket Created: ${ticket.id}</h3>
            
            <!-- Status and Time Tracking -->
            <div style="background: ${isOverdue ? '#fee2e2' : '#f0fdf4'}; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border-left: 4px solid ${isOverdue ? '#dc2626' : '#10b981'};">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                    <div>
                        <strong style="color: ${isOverdue ? '#dc2626' : '#059669'};">Status:</strong>
                        <span style="margin-left: 0.5rem; padding: 0.25rem 0.75rem; background: ${getStatusColor(ticket.status)}; color: white; border-radius: 20px; font-size: 0.875rem; font-weight: 600;">
                            ${ticket.status.toUpperCase().replace('_', ' ')}
                        </span>
                    </div>
                    <div>
                        <strong style="color: ${isOverdue ? '#dc2626' : '#059669'};">Time Remaining:</strong>
                        <span style="margin-left: 0.5rem; font-weight: 600; color: ${isOverdue ? '#dc2626' : '#059669'};">
                            ${isOverdue ? '⚠️ OVERDUE' : formatTimeRemaining(timeRemaining)}
                        </span>
                    </div>
                    <div>
                        <strong style="color: ${isOverdue ? '#dc2626' : '#059669'};">Deadline:</strong>
                        <span style="margin-left: 0.5rem;">
                            ${new Date(deadline).toLocaleString()}
                        </span>
                    </div>
                </div>
            </div>
            
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">Priority</span>
                    <span class="info-value">
                        <span class="priority-badge priority-${ticket.priority}">${ticket.priority.toUpperCase()}</span>
                    </span>
                </div>
                <div class="info-item">
                    <span class="info-label">Domain</span>
                    <span class="info-value">${ticket.domain.charAt(0).toUpperCase() + ticket.domain.slice(1)}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Assigned Team</span>
                    <span class="info-value">${analysis.assignedTeam}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Response Time</span>
                    <span class="info-value">${analysis.estimatedResponseTime}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Risk Level</span>
                    <span class="info-value">${analysis.riskLevel}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Automation</span>
                    <span class="info-value">${analysis.automationPossible ? '✅ Possible' : '❌ Manual'}</span>
                </div>
            </div>
            
            <!-- Resolution Actions -->
            ${ticket.status === 'open' || ticket.status === 'in_progress' ? `
            <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
                <button onclick="updateTicketStatus('${ticket.id}', 'in_progress')" class="btn" style="background: #3b82f6; padding: 0.5rem 1rem; width: auto;">
                    Start Working
                </button>
                <button onclick="resolveTicket('${ticket.id}')" class="btn" style="background: #10b981; padding: 0.5rem 1rem; width: auto;">
                    Mark as Resolved
                </button>
            </div>
            ` : ''}
            
            ${ticket.status === 'resolved' && ticket.resolved_at ? `
            <div style="background: #d1fae5; padding: 1rem; border-radius: 8px; margin-top: 1rem; border-left: 4px solid #10b981;">
                <strong style="color: #059669;">✅ Resolved:</strong>
                <span style="margin-left: 0.5rem;">${new Date(ticket.resolved_at).toLocaleString()}</span>
                ${ticket.resolution_notes ? `<p style="margin-top: 0.5rem; color: #065f46;"><strong>Notes:</strong> ${ticket.resolution_notes}</p>` : ''}
            </div>
            ` : ''}
        </div>
        
        ${analysis.ai_solution ? `
        <div class="triage-info" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-left: 4px solid #ffd700;">
            <h3 style="color: white; border-bottom-color: rgba(255,255,255,0.3);">🤖 AI-Powered Solution</h3>
            <div style="background: rgba(255,255,255,0.1); padding: 1rem; border-radius: 8px; margin-top: 1rem;">
                <p style="white-space: pre-wrap; line-height: 1.8;">${analysis.ai_solution}</p>
            </div>
            <div style="margin-top: 1rem; display: flex; gap: 1rem; flex-wrap: wrap;">
                <span style="background: rgba(255,255,255,0.2); padding: 0.5rem 1rem; border-radius: 20px;">
                    ${analysis.can_auto_resolve ? '✅ Can Auto-Resolve' : '👤 Requires Human Review'}
                </span>
                ${analysis.confidence ? `
                <span style="background: rgba(255,255,255,0.2); padding: 0.5rem 1rem; border-radius: 20px;">
                    📊 Confidence: ${Math.round(analysis.confidence * 100)}%
                </span>
                ` : ''}
            </div>
        </div>
        ` : ''}
        
        <div class="triage-info">
            <h3>Suggested Actions</h3>
            <ul style="margin-left: 1.5rem; line-height: 1.8;">
                ${analysis.suggestedActions.map(action => `<li>${action}</li>`).join('')}
            </ul>
        </div>
        
        <div class="triage-info">
            <h3>Ticket Details</h3>
            <p><strong>Title:</strong> ${ticket.title}</p>
            <p><strong>Description:</strong> ${ticket.description}</p>
            <p><strong>Customer Email:</strong> ${ticket.email}</p>
            ${ticket.tags.length > 0 ? `<p><strong>Tags:</strong> ${ticket.tags.join(', ')}</p>` : ''}
        </div>
    `;
}

// Update dashboard
function updateDashboard() {
    // Update stats
    const stats = {
        critical: tickets.filter(t => t.priority === 'critical').length,
        high: tickets.filter(t => t.priority === 'high').length,
        medium: tickets.filter(t => t.priority === 'medium').length,
        low: tickets.filter(t => t.priority === 'low').length
    };
    
    criticalCount.textContent = stats.critical;
    highCount.textContent = stats.high;
    mediumCount.textContent = stats.medium;
    lowCount.textContent = stats.low;
    
    // Update tickets list
    if (tickets.length === 0) {
        ticketsList.innerHTML = '<p class="empty-state">No tickets submitted yet</p>';
        return;
    }
    
    // Sort tickets by priority and timestamp
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const sortedTickets = [...tickets].sort((a, b) => {
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return new Date(b.timestamp) - new Date(a.timestamp);
    });
    
    ticketsList.innerHTML = sortedTickets.map(ticket => {
        // Calculate time remaining
        const deadline = new Date(ticket.deadline || ticket.timestamp);
        const now = new Date();
        const timeRemaining = Math.max(0, Math.floor((deadline - now) / 60000));
        const isOverdue = timeRemaining === 0 && ticket.status === 'open';
        
        return `
        <div class="ticket-item ${ticket.priority}" style="border-left-color: ${getStatusColor(ticket.status)};">
            <div class="ticket-header">
                <div>
                    <div class="ticket-title">${ticket.title}</div>
                    <div class="ticket-id">${ticket.id}</div>
                </div>
                <div style="display: flex; gap: 0.5rem; align-items: center;">
                    <span style="background: ${getStatusColor(ticket.status)}; color: white; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600;">
                        ${ticket.status.toUpperCase().replace('_', ' ')}
                    </span>
                    <span class="priority-badge priority-${ticket.priority}">${ticket.priority.toUpperCase()}</span>
                </div>
            </div>
            
            <!-- Time Remaining Bar -->
            ${ticket.status === 'open' || ticket.status === 'in_progress' ? `
            <div style="margin: 0.75rem 0; background: #f1f5f9; border-radius: 8px; padding: 0.5rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.875rem;">
                    <span style="font-weight: 600; color: ${isOverdue ? '#dc2626' : '#059669'};">
                        ${isOverdue ? '⚠️ OVERDUE' : '⏱️ ' + formatTimeRemaining(timeRemaining)}
                    </span>
                    <span style="color: #64748b;">
                        Due: ${deadline.toLocaleTimeString()}
                    </span>
                </div>
            </div>
            ` : ''}
            
            ${ticket.status === 'resolved' ? `
            <div style="margin: 0.75rem 0; background: #d1fae5; border-radius: 8px; padding: 0.5rem; font-size: 0.875rem; color: #059669;">
                ✅ Resolved: ${new Date(ticket.resolved_at).toLocaleString()}
            </div>
            ` : ''}
            
            <div class="ticket-meta">
                <span class="ticket-domain">
                    <span class="domain-badge">${ticket.domain.toUpperCase()}</span>
                </span>
                <span>👤 ${ticket.email}</span>
                <span>🕒 ${formatTimestamp(ticket.timestamp)}</span>
                <span>👥 ${ticket.assignedTeam}</span>
            </div>
            ${ticket.tags.length > 0 ? `
                <div style="margin-top: 0.5rem; font-size: 0.875rem;">
                    🏷️ ${ticket.tags.map(tag => `<span style="background: #e2e8f0; padding: 0.125rem 0.5rem; border-radius: 4px; margin-right: 0.25rem;">${tag}</span>`).join('')}
                </div>
            ` : ''}
        </div>
        `;
    }).join('');
}

// Format timestamp
function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
}

// LocalStorage functions
function saveTicketsToStorage() {
    localStorage.setItem('triageTickets', JSON.stringify(tickets));
    localStorage.setItem('ticketIdCounter', ticketIdCounter.toString());
}

function loadTicketsFromStorage() {
    const stored = localStorage.getItem('triageTickets');
    const storedCounter = localStorage.getItem('ticketIdCounter');
    
    if (stored) {
        tickets = JSON.parse(stored);
    }
    
    if (storedCounter) {
        ticketIdCounter = parseInt(storedCounter);
    }
}

// Made with Bob

// Helper function to get status color
function getStatusColor(status) {
    const colors = {
        'open': '#3b82f6',
        'in_progress': '#f59e0b',
        'waiting': '#8b5cf6',
        'resolved': '#10b981',
        'closed': '#6b7280'
    };
    return colors[status] || '#6b7280';
}

// Helper function to format time remaining
function formatTimeRemaining(minutes) {
    if (minutes < 60) {
        return `${minutes} minutes`;
    } else if (minutes < 1440) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    } else {
        const days = Math.floor(minutes / 1440);
        const hours = Math.floor((minutes % 1440) / 60);
        return `${days}d ${hours}h`;
    }
}

// Function to update ticket status
async function updateTicketStatus(ticketId, newStatus) {
    try {
        const response = await fetch(`/api/tickets/${ticketId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(`Ticket status updated to: ${newStatus.replace('_', ' ').toUpperCase()}`);
            // Reload the page to show updated status
            location.reload();
        } else {
            alert('Error updating status: ' + result.error);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Function to resolve ticket
async function resolveTicket(ticketId) {
    const notes = prompt('Enter resolution notes (optional):');
    
    try {
        const response = await fetch(`/api/tickets/${ticketId}/resolve`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                resolution_notes: notes || 'Ticket resolved successfully'
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert('✅ Ticket marked as resolved!');
            // Reload the page to show resolved status
            location.reload();
        } else {
            alert('Error resolving ticket: ' + result.error);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}
