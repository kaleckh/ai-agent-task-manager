# AI Agent Task Manager

An autonomous task management system that discovers and manages tasks from multiple sources including GitHub, calendar, and local files.

## Features

- 🤖 **Autonomous Task Discovery**: Automatically finds tasks from GitHub issues/PRs
- 🎯 **Priority Management**: Smart prioritization of tasks
- 📊 **Statistics Tracking**: Monitor completion rates and productivity
- 🌐 **Web Interface**: Beautiful dark-themed UI for task management
- 🔧 **CLI Tools**: Command-line interface for power users
- 🔗 **GitHub Integration**: Full integration with GitHub API

## Quick Start

1. **Configure GitHub Token**
   ```json
   // In task_manager_config.json
   {
     "github": {
       "token": "YOUR_GITHUB_TOKEN"
     }
   }
   ```

2. **Discover Tasks**
   ```bash
   node task_cli.js discover
   ```

3. **View Tasks**
   ```bash
   node task_cli.js list
   ```

4. **Complete a Task**
   ```bash
   node task_cli.js complete <task-id>
   ```

## Commands

- `node task_cli.js list` - Show all tasks
- `node task_cli.js discover` - Find new tasks from GitHub
- `node task_cli.js add "Task name"` - Add manual task
- `node task_cli.js complete <id>` - Complete a task
- `node task_cli.js stats` - Show statistics
- `node task_cli.js github repos` - List GitHub repositories

## Configuration

Edit `task_manager_config.json` to customize:
- Discovery sources (GitHub, calendar, local files)
- Autonomy level
- Approval requirements
- Priority settings

## Web Interface

Open `task_manager.html` in your browser for a visual task management interface.

## Architecture

- `task_manager.js` - Core task management logic
- `github_integration.js` - GitHub API integration
- `task_cli.js` - Command-line interface
- `task_manager.html` - Web UI
- `task_manager_config.json` - Configuration file