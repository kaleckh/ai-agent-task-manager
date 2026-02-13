const https = require('https');
const fs = require('fs');

class GitHubIntegration {
    constructor(token) {
        this.token = token;
        this.baseURL = 'api.github.com';
    }

    makeRequest(path, method = 'GET', data = null) {
        return new Promise((resolve, reject) => {
            const options = {
                hostname: this.baseURL,
                path: path,
                method: method,
                headers: {
                    'User-Agent': 'Clawdbot-TaskManager',
                    'Authorization': `token ${this.token}`,
                    'Accept': 'application/vnd.github.v3+json'
                }
            };

            if (data) {
                const jsonData = JSON.stringify(data);
                options.headers['Content-Type'] = 'application/json';
                options.headers['Content-Length'] = Buffer.byteLength(jsonData);
            }

            const req = https.request(options, (res) => {
                let body = '';
                res.on('data', chunk => body += chunk);
                res.on('end', () => {
                    try {
                        const parsed = JSON.parse(body);
                        resolve(parsed);
                    } catch (e) {
                        resolve(body);
                    }
                });
            });

            req.on('error', reject);

            if (data) {
                req.write(JSON.stringify(data));
            }
            req.end();
        });
    }

    // Get user repositories
    async getRepositories() {
        return await this.makeRequest('/user/repos?sort=updated&per_page=10');
    }

    // Get issues for a repository
    async getIssues(owner, repo) {
        return await this.makeRequest(`/repos/${owner}/${repo}/issues?state=open&per_page=10`);
    }

    // Get pull requests for a repository
    async getPullRequests(owner, repo) {
        return await this.makeRequest(`/repos/${owner}/${repo}/pulls?state=open&per_page=10`);
    }

    // Create a new issue
    async createIssue(owner, repo, title, body, labels = []) {
        const data = { title, body, labels };
        return await this.makeRequest(`/repos/${owner}/${repo}/issues`, 'POST', data);
    }

    // Get rate limit status
    async getRateLimit() {
        return await this.makeRequest('/rate_limit');
    }
}

// Export for use in other modules
module.exports = GitHubIntegration;

// If running directly, test the integration
if (require.main === module) {
    const token = process.env.GITHUB_TOKEN;
    if (!token) {
        console.error('Please set GITHUB_TOKEN environment variable');
        process.exit(1);
    }

    const github = new GitHubIntegration(token);
    
    // Test getting repositories
    github.getRepositories()
        .then(repos => {
            console.log('Your repositories:');
            repos.forEach(repo => {
                console.log(`- ${repo.full_name} (${repo.private ? 'private' : 'public'})`);
                console.log(`  ${repo.description || 'No description'}`);
                console.log(`  Updated: ${repo.updated_at}`);
            });
        })
        .catch(err => console.error('Error:', err));
}