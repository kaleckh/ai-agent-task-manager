const GitHubIntegration = require('./github_integration');
const fs = require('fs');

class TaskManager {
    constructor() {
        this.tasks = {
            active: [],
            queue: [],
            completed: []
        };
        this.github = null;
        this.config = {};
        this.loadConfig();
        this.loadTasks();
    }

    loadConfig() {
        try {
            this.config = JSON.parse(fs.readFileSync('task_manager_config.json', 'utf8'));
            
            // Get token from environment variable or config
            let token = null;
            if (this.config.github && this.config.github.token_env_var) {
                token = process.env[this.config.github.token_env_var];
            } else if (this.config.github && this.config.github.token) {
                token = this.config.github.token;
            }
            
            if (token) {
                this.github = new GitHubIntegration(token);
            }
        } catch (err) {
            console.log('No config found, using defaults');
        }
    }

    loadTasks() {
        try {
            const data = fs.readFileSync('tasks.json', 'utf8');
            this.tasks = JSON.parse(data);
        } catch (err) {
            console.log('No existing tasks found, starting fresh');
        }
    }

    saveTasks() {
        fs.writeFileSync('tasks.json', JSON.stringify(this.tasks, null, 2));
    }

    addTask(task) {
        task.id = Date.now();
        task.created = new Date().toISOString();
        task.status = 'active';
        this.tasks.active.push(task);
        this.saveTasks();
        return task;
    }

    completeTask(taskId, success = true) {
        const task = this.tasks.active.find(t => t.id === taskId);
        if (task) {
            task.status = 'completed';
            task.completed = new Date().toISOString();
            task.success = success;
            this.tasks.active = this.tasks.active.filter(t => t.id !== taskId);
            this.tasks.completed.push(task);
            this.saveTasks();
        }
    }

    async discoverGitHubTasks() {
        if (!this.github) {
            console.log('GitHub not configured');
            return [];
        }

        const tasks = [];
        
        try {
            // Get repositories
            const repos = await this.github.getRepositories();
            
            for (const repo of repos.slice(0, 3)) { // Limit to 3 repos
                const [owner, name] = repo.full_name.split('/');
                
                // Check for open issues
                const issues = await this.github.getIssues(owner, name);
                issues.forEach(issue => {
                    if (!issue.pull_request) { // Only actual issues, not PRs
                        tasks.push({
                            source: 'github',
                            type: 'issue',
                            title: `Fix issue: ${issue.title}`,
                            description: issue.body,
                            url: issue.html_url,
                            priority: issue.labels.some(l => l.name === 'bug') ? 'high' : 'medium',
                            repo: repo.full_name,
                            issue_number: issue.number
                        });
                    }
                });
                
                // Check for open PRs needing review
                const prs = await this.github.getPullRequests(owner, name);
                prs.forEach(pr => {
                    tasks.push({
                        source: 'github',
                        type: 'pr_review',
                        title: `Review PR: ${pr.title}`,
                        description: pr.body,
                        url: pr.html_url,
                        priority: 'medium',
                        repo: repo.full_name,
                        pr_number: pr.number
                    });
                });
            }
        } catch (err) {
            console.error('Error discovering GitHub tasks:', err);
        }
        
        return tasks;
    }

    async discoverTasks() {
        console.log('Discovering tasks...');
        
        const discovered = [];
        
        // Discover GitHub tasks
        if (this.config.discovery_sources?.github?.enabled) {
            const githubTasks = await this.discoverGitHubTasks();
            discovered.push(...githubTasks);
        }
        
        // Add discovered tasks to queue
        discovered.forEach(task => {
            const exists = this.tasks.queue.find(t => 
                t.source === task.source && 
                t.type === task.type && 
                t.url === task.url
            );
            
            if (!exists) {
                this.tasks.queue.push(task);
            }
        });
        
        this.saveTasks();
        console.log(`Discovered ${discovered.length} new tasks`);
        return discovered;
    }

    getStats() {
        const total = this.tasks.completed.length;
        const successful = this.tasks.completed.filter(t => t.success).length;
        return {
            total: total,
            successful: successful,
            successRate: total > 0 ? Math.round((successful / total) * 100) : 0
        };
    }
}

// Export for use in other modules
module.exports = TaskManager;

// If running directly, test the task manager
if (require.main === module) {
    const manager = new TaskManager();
    
    // Test task discovery
    manager.discoverTasks()
        .then(() => {
            console.log('Current tasks:');
            console.log('Queue:', manager.tasks.queue);
            console.log('Stats:', manager.getStats());
        })
        .catch(err => console.error('Error:', err));
}