import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, Project, User } from '../../services/api.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-organizer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container">
      <!-- Header -->
      <div class="dash-header">
        <div>
          <h1>Organizer Dashboard</h1>
          <p class="welcome-text">Welcome, {{ currentUser?.name || 'Organizer' }}</p>
        </div>
        <button class="btn-logout" (click)="logout()">Logout</button>
      </div>

      <div class="dashboard-grid">
        <!-- Add Project Form -->
        <div class="card-3d form-card">
          <h3>📋 Add New Project</h3>
          
          <form (ngSubmit)="submitProject()">
            <div class="form-group">
              <label>Project Name</label>
              <input type="text" [(ngModel)]="newProject.name" name="name" placeholder="Enter project name" required>
            </div>
            
            <div class="form-group">
              <label>Description</label>
              <textarea [(ngModel)]="newProject.description" name="description" rows="4" placeholder="Describe your project..." required></textarea>
            </div>
            
            <div class="form-group">
              <label>Location Name</label>
              <input type="text" [(ngModel)]="newProject.location" name="location" placeholder="e.g., Central Park, New York">
            </div>
            
            <div class="form-group">
              <label>Coordinates</label>
              <div class="coord-inputs">
                <input type="number" [(ngModel)]="newProject.latitude" name="lat" placeholder="Latitude" step="any" required>
                <input type="number" [(ngModel)]="newProject.longitude" name="lng" placeholder="Longitude" step="any" required>
              </div>
            </div>

            <div class="form-group">
              <label>Reward Points (for contributors)</label>
              <input type="number" [(ngModel)]="newProject.rewardPoints" name="reward" placeholder="Points per contribution" min="1">
            </div>

            <button type="submit" class="btn-3d btn-submit" [disabled]="submitting">
              {{ submitting ? 'Launching...' : '🚀 Launch Project Now' }}
            </button>
          </form>

          <div *ngIf="successMsg" class="success-msg">{{ successMsg }}</div>
        </div>

        <!-- Projects Column -->
        <div class="projects-column">
          <!-- My Projects -->
          <div class="projects-section">
            <h3>📁 My Projects</h3>
            
            <div *ngIf="myProjects.length === 0" class="empty-state">
              No projects yet. Create your first project!
            </div>

            <div class="projects-list">
              <div *ngFor="let project of myProjects" class="project-card card-3d">
                <div class="project-header">
                  <h4>{{ project.name }}</h4>
                  <span class="status-badge" [ngClass]="project.status?.toLowerCase()">{{ project.status }}</span>
                </div>
                <p class="project-desc">{{ project.description }}</p>
                <div class="project-meta">
                  <span>📍 {{ project.location || 'No location' }}</span>
                  <span>🎁 {{ project.rewardPoints }} pts</span>
                </div>
                <div class="project-coords">
                  Lat: {{ project.latitude?.toFixed(4) }}, Lng: {{ project.longitude?.toFixed(4) }}
                </div>
                
                <!-- Simple Map Preview -->
                <div class="map-preview">
                  <iframe 
                    [src]="getMapUrl(project)" 
                    width="100%" 
                    height="120" 
                    style="border:0; border-radius: 0.5rem;" 
                    loading="lazy">
                  </iframe>
                </div>
              </div>
            </div>
          </div>

          <!-- All Available Projects -->
          <div class="projects-section" style="margin-top: 2.5rem;">
            <h3>🌍 All Available Projects</h3>
            
            <div *ngIf="allProjects.length === 0" class="empty-state">
              No other projects available yet.
            </div>

            <div class="projects-grid-horizontal">
              <div *ngFor="let project of allProjects" class="project-card card-3d">
                <div class="project-header">
                  <h4>{{ project.name }}</h4>
                  <span class="reward-tag">🎁 {{ project.rewardPoints }} pts</span>
                </div>
                <p class="project-desc">{{ project.description }}</p>
                <div class="project-meta">
                  <span>👤 {{ project.organizerName || 'Other Organizer' }}</span>
                  <span>📍 {{ project.location || 'Location' }}</span>
                </div>
                
                <div class="map-preview">
                  <iframe 
                    [src]="getMapUrl(project)" 
                    width="100%" 
                    height="100" 
                    style="border:0; border-radius: 0.5rem;" 
                    loading="lazy">
                  </iframe>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }
    .dash-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .dash-header h1 {
      margin: 0;
      font-size: 2rem;
    }
    .welcome-text {
      color: #94a3b8;
      margin: 0.25rem 0 0;
    }
    .btn-logout {
      background: transparent;
      border: 1px solid #ef4444;
      color: #ef4444;
      padding: 0.5rem 1rem;
      border-radius: 0.5rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-logout:hover {
      background: #ef4444;
      color: white;
    }
    .dashboard-grid {
      display: grid;
      grid-template-columns: 400px 1fr;
      gap: 2rem;
      align-items: start;
    }
    @media (max-width: 1024px) {
      .dashboard-grid { grid-template-columns: 1fr; }
    }
    .form-card h3 {
      margin-top: 0;
      margin-bottom: 1.5rem;
      color: #4ade80;
    }
    .form-group {
      margin-bottom: 1.25rem;
    }
    .form-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-size: 0.9rem;
      color: #cbd5e1;
    }
    .coord-inputs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
    }
    .btn-submit {
      width: 100%;
      margin-top: 0.5rem;
      background: linear-gradient(135deg, #4ade80, #22c55e);
      color: white;
      border: none;
      padding: 0.8rem;
      border-radius: 0.5rem;
      font-weight: 600;
      cursor: pointer;
    }
    .success-msg {
      margin-top: 1rem;
      padding: 0.75rem;
      background: rgba(74, 222, 128, 0.15);
      color: #4ade80;
      border-radius: 0.5rem;
      text-align: center;
    }
    .projects-section h3 {
      margin-top: 0;
      margin-bottom: 1.5rem;
      color: #60a5fa;
    }
    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #64748b;
      background: rgba(255,255,255,0.02);
      border-radius: 1rem;
      border: 1px dashed rgba(255,255,255,0.1);
    }
    .projects-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1rem;
    }
    .projects-grid-horizontal {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
    }
    .project-card {
      padding: 1.25rem;
      background: rgba(255,255,255,0.03);
    }
    .project-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.75rem;
    }
    .project-header h4 {
      margin: 0;
      font-size: 1.1rem;
      color: white;
    }
    .status-badge {
      padding: 0.2rem 0.6rem;
      border-radius: 1rem;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
    }
    .status-badge.pending { background: rgba(251, 191, 36, 0.2); color: #fbbf24; }
    .status-badge.approved { background: rgba(74, 222, 128, 0.2); color: #4ade80; }
    .reward-tag {
      background: rgba(96, 165, 250, 0.15);
      color: #60a5fa;
      padding: 0.2rem 0.5rem;
      border-radius: 0.4rem;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .project-desc {
      color: #94a3b8;
      font-size: 0.85rem;
      margin-bottom: 0.75rem;
      height: 2.5rem;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
    .project-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      font-size: 0.8rem;
      color: #64748b;
      margin-bottom: 0.5rem;
    }
    .project-coords {
      font-size: 0.75rem;
      color: #475569;
      margin-bottom: 0.75rem;
    }
    .map-preview {
      border-radius: 0.5rem;
      overflow: hidden;
      border: 1px solid rgba(255,255,255,0.05);
    }
  `]
})
export class OrganizerDashboardComponent implements OnInit {
  currentUser: User | null = null;
  myProjects: Project[] = [];
  allProjects: Project[] = [];
  newProject: Project = { name: '', description: '', latitude: 0, longitude: 0, rewardPoints: 10 };
  submitting = false;
  successMsg = '';

  constructor(
    private api: ApiService,
    private router: Router,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit() {
    this.currentUser = this.api.getCurrentUser();
    if (!this.currentUser || this.currentUser.role !== 'ORGANIZER') {
      this.router.navigate(['/organizer-login']);
      return;
    }
    this.loadProjects();
  }

  loadProjects() {
    console.log('Loading projects for organizer:', this.currentUser?.id);
    if (this.currentUser?.id) {
      // My Projects
      this.api.getOrganizerProjects(this.currentUser.id).subscribe(data => {
        console.log('My projects loaded:', data.length);
        this.myProjects = data;
      });
      // All Projects
      this.api.getPublicProjects().subscribe(data => {
        console.log('Public projects loaded:', data.length);
        this.allProjects = data;
      });
    }
  }

  submitProject() {
    if (!this.currentUser) return;

    this.submitting = true;
    this.newProject.organizerId = this.currentUser.id;
    this.newProject.organizerName = this.currentUser.name || this.currentUser.username;
    this.newProject.status = 'APPROVED'; // Force approved for immediate visibility

    console.log('Submitting project:', this.newProject);

    this.api.requestProject(this.newProject).subscribe({
      next: (saved) => {
        console.log('Project saved:', saved);
        this.successMsg = '✨ Project is now LIVE and visible to all members!';
        this.newProject = { name: '', description: '', latitude: 0, longitude: 0, rewardPoints: 10 };
        this.loadProjects();
        this.submitting = false;
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => {
        console.error('Error saving project:', err);
        this.submitting = false;
      }
    });
  }

  getMapUrl(project: Project): SafeResourceUrl {
    const url = `https://www.openstreetmap.org/export/embed.html?bbox=${(project.longitude || 0) - 0.01},${(project.latitude || 0) - 0.01},${(project.longitude || 0) + 0.01},${(project.latitude || 0) + 0.01}&layer=mapnik&marker=${project.latitude},${project.longitude}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  logout() {
    this.api.logout();
    this.router.navigate(['/']);
  }
}
