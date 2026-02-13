# Task Discovery Agent Skill
# Searches for opportunities and creates actionable tasks

import os
import json
from datetime import datetime, timedelta

def scan_for_tasks():
    """Scans various sources for potential tasks"""
    tasks = []
    
    # Check GitHub for repo issues that need attention
    # Check calendar for upcoming events
    # Check email for flagged items
    # Check local files for TODO patterns
    
    return tasks

def prioritize_tasks(tasks):
    """Prioritizes discovered tasks by urgency/importance"""
    return sorted(tasks, key=lambda x: (x.get('urgency', 0), x.get('impact', 0)), reverse=True)

def create_action_plan(task):
    """Breaks down tasks into actionable steps"""
    return {
        'steps': [],
        'tools_needed': [],
        'estimated_time': 0
    }