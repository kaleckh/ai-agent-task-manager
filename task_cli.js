#!/usr/bin/env node

const TaskManager = require('./task_manager');
const fs = require('fs');

const args = process.argv.slice(2);
const command = args[0];

const manager = new TaskManager();

function showHelp() {
    console.log(`
Task Manager CLI

Usage: node task_cli.js <command> [options]

Commands:
  list              Show all tasks
  discover          Discover new tasks from configured sources
  add <title>       Add a new task
  complete <id>     Complete a task
  stats             Show statistics
  github <action>   GitHub specific actions
    
Examples:
  node task_cli.js list
  node task_cli.js discover
  node task_cli.js add "Review pull requests"
  node task_cli.js complete 1234567890
  node task_cli.js github repos
    `);
}

async function main() {
    switch (command) {
        case 'list':
            console.log('\n📋 Active Tasks:');
            manager.tasks.active.forEach(task => {
                console.log(`  ${task.id}: ${task.title || task.text} [${task.priority}]`);
            });
            
            console.log('\n⏳ Task Queue:');
            manager.tasks.queue.forEach(task => {
                console.log(`  ${task.title || task.text} [${task.priority}] (${task.source})`);
            });
            
            console.log('\n✅ Recent Completed:');
            manager.tasks.completed.slice(-5).forEach(task => {
                console.log(`  ✅ ${task.title || task.text}`);
            });
            break;
            
        case 'discover':
            console.log('🔍 Discovering tasks...');
            const discovered = await manager.discoverTasks();
            console.log(`Found ${discovered.length} new tasks`);
            break;
            
        case 'add':
            const title = args.slice(1).join(' ');
            if (!title) {
                console.error('Please provide a task title');
                process.exit(1);
            }
            const task = manager.addTask({
                title: title,
                priority: 'medium'
            });
            console.log(`Added task: ${title} (ID: ${task.id})`);
            break;
            
        case 'complete':
            const taskId = parseInt(args[1]);
            if (!taskId) {
                console.error('Please provide a task ID');
                process.exit(1);
            }
            manager.completeTask(taskId);
            console.log(`Completed task ${taskId}`);
            break;
            
        case 'stats':
            const stats = manager.getStats();
            console.log('\n📊 Task Statistics:');
            console.log(`  Total completed: ${stats.total}`);
            console.log(`  Success rate: ${stats.successRate}%`);
            break;
            
        case 'github':
            const githubAction = args[1];
            if (!manager.github) {
                console.error('GitHub not configured. Set GITHUB_TOKEN environment variable.');
                process.exit(1);
            }
            
            switch (githubAction) {
                case 'repos':
                    const repos = await manager.github.getRepositories();
                    console.log('\nYour repositories:');
                    repos.forEach(repo => {
                        console.log(`  - ${repo.full_name}`);
                        console.log(`    ${repo.description || 'No description'}`);
                    });
                    break;
                    
                default:
                    console.error('Unknown GitHub action. Use: repos');
            }
            break;
            
        default:
            showHelp();
    }
}

main().catch(err => {
    console.error('Error:', err);
    process.exit(1);
});