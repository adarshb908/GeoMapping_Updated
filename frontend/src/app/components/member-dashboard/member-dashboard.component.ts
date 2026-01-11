import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, Project, User, Enrollment } from '../../services/api.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-member-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container">
      <!-- Header -->
      <div class="dash-header">
        <div>
          <h1>Member Dashboard</h1>
          <p class="welcome-text">Welcome, {{ currentUser?.name || 'Member' }}</p>
        </div>
        <div class="header-actions">
          <div class="rewards-badge">
            🎁 <span>{{ currentUser?.rewardPoints || 0 }}</span> Points
          </div>
          <button class="btn-logout" (click)="logout()">Logout</button>
        </div>
      </div>

      <div class="dashboard-grid">
        <!-- User Profile Card -->
        <div class="card-3d profile-card">
          <h3>👤 My Profile</h3>
          <div class="profile-info">
            <div class="info-row">
              <span class="label">Name:</span>
              <span class="value">{{ currentUser?.name }}</span>
            </div>
            <div class="info-row">
              <span class="label">Email:</span>
              <span class="value">{{ currentUser?.email }}</span>
            </div>
            <div class="info-row">
              <span class="label">Phone:</span>
              <span class="value">{{ currentUser?.phoneNumber || 'Not set' }}</span>
            </div>
            <div class="info-row">
              <span class="label">Location:</span>
              <span class="value">{{ currentUser?.locationLat?.toFixed(4) }}, {{ currentUser?.locationLng?.toFixed(4) }}</span>
            </div>
          </div>
          
          <div class="stats-grid">
            <div class="stat-box">
              <div class="stat-value">{{ enrollments.length }}</div>
              <div class="stat-label">Enrolled</div>
            </div>
            <div class="stat-box rewards">
              <div class="stat-value">{{ currentUser?.rewardPoints || 0 }}</div>
              <div class="stat-label">Total Points</div>
            </div>
          </div>
        </div>

        <!-- Available Projects -->
        <div class="projects-section">
          <div class="section-header">
            <h3>🌍 Available Projects</h3>
            <div class="filter-location">
              <button class="btn-filter" (click)="filterByLocation()" [class.active]="filterNearby">
                📍 Near Me
              </button>
            </div>
          </div>

          <div *ngIf="projects.length === 0" class="empty-state">
            No projects available at the moment.
          </div>

          <div class="projects-grid">
            <div *ngFor="let project of filteredProjects" class="project-card card-3d">
              <div class="project-header">
                <h4>{{ project.name }}</h4>
                <span class="reward-tag">🎁 {{ project.rewardPoints }} pts</span>
              </div>
              
              <p class="project-desc">{{ project.description }}</p>
              
              <div class="project-meta">
                <span>📍 {{ project.location || 'Unknown location' }}</span>
                <span>👤 {{ project.organizerName }}</span>
              </div>

              <div class="project-distance" *ngIf="currentUser?.locationLat">
                ~{{ calculateDistance(project) }} km away
              </div>

              <!-- Map Preview -->
              <div class="map-preview">
                <iframe 
                  [src]="getMapUrl(project)" 
                  width="100%" 
                  height="120" 
                  style="border:0; border-radius: 0.5rem;" 
                  loading="lazy">
                </iframe>
              </div>

              <button 
                class="btn-3d btn-enroll" 
                (click)="enrollInProject(project)"
                [disabled]="isEnrolled(project.id!)">
                {{ isEnrolled(project.id!) ? '✓ Enrolled' : 'Enroll & Earn Points' }}
              </button>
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
    .header-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .rewards-badge {
      background: linear-gradient(135deg, #fbbf24, #f59e0b);
      color: #000;
      padding: 0.5rem 1rem;
      border-radius: 2rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .rewards-badge span {
      font-size: 1.25rem;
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
      grid-template-columns: 350px 1fr;
      gap: 2rem;
      align-items: start;
    }
    @media (max-width: 1024px) {
      .dashboard-grid { grid-template-columns: 1fr; }
    }
    .profile-card h3 {
      margin-top: 0;
      margin-bottom: 1.5rem;
      color: #60a5fa;
    }
    .profile-info {
      margin-bottom: 1.5rem;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 0.75rem 0;
      border-bottom: 1px solid rgba(255,255,255,0.05);
    }
    .info-row .label {
      color: #64748b;
    }
    .info-row .value {
      color: #e2e8f0;
      font-weight: 500;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .stat-box {
      text-align: center;
      padding: 1rem;
      background: rgba(255,255,255,0.03);
      border-radius: 0.75rem;
    }
    .stat-box.rewards {
      background: rgba(251, 191, 36, 0.1);
    }
    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: #fff;
    }
    .stat-box.rewards .stat-value {
      color: #fbbf24;
    }
    .stat-label {
      color: #64748b;
      font-size: 0.85rem;
      margin-top: 0.25rem;
    }
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }
    .section-header h3 {
      margin: 0;
    }
    .btn-filter {
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      color: #94a3b8;
      padding: 0.5rem 1rem;
      border-radius: 0.5rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-filter.active {
      background: rgba(96, 165, 250, 0.2);
      border-color: #60a5fa;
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
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.5rem;
    }
    .project-card {
      padding: 1.5rem;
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
    }
    .reward-tag {
      background: rgba(251, 191, 36, 0.15);
      color: #fbbf24;
      padding: 0.25rem 0.5rem;
      border-radius: 0.5rem;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .project-desc {
      color: #94a3b8;
      font-size: 0.9rem;
      margin-bottom: 0.75rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .project-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      font-size: 0.85rem;
      color: #64748b;
      margin-bottom: 0.5rem;
    }
    .project-distance {
      font-size: 0.85rem;
      color: #60a5fa;
      margin-bottom: 0.75rem;
    }
    .map-preview {
      border-radius: 0.5rem;
      overflow: hidden;
      margin-bottom: 1rem;
    }
    .btn-enroll {
      width: 100%;
      background: linear-gradient(135deg, #60a5fa, #3b82f6);
      color: white;
    }
    .btn-enroll:disabled {
      background: rgba(255,255,255,0.1);
      color: #4ade80;
      cursor: default;
    }
  `]
})
export class MemberDashboardComponent implements OnInit {
  currentUser: User | null = null;
  projects: Project[] = [];
  enrollments: Enrollment[] = [];
  enrolledProjectIds: Set<number> = new Set();
  filterNearby = false;
  enrolling: number | null = null;

  constructor(
    private api: ApiService,
    private router: Router,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit() {
    this.api.user$.subscribe(user => {
      this.currentUser = user;
    });

    if (!this.currentUser || this.currentUser.role !== 'MEMBER') {
      this.router.navigate(['/member-login']);
      return;
    }
    this.loadData();
  }

  loadData() {
    this.api.getPublicProjects().subscribe(data => {
      this.projects = data;
    });

    if (this.currentUser?.id) {
      this.api.getMemberFullDetails(this.currentUser.id).subscribe();

      this.api.getMemberEnrollments(this.currentUser.id).subscribe(data => {
        this.enrollments = data;
        this.enrolledProjectIds = new Set(data.map(e => e.projectId));
      });
    }
  }

  get filteredProjects(): Project[] {
    if (!this.filterNearby || !this.currentUser?.locationLat) {
      return this.projects;
    }
    // Filter projects within 50km
    return this.projects.filter(p => this.calculateDistance(p) <= 50);
  }

  calculateDistance(project: Project): number {
    if (!this.currentUser?.locationLat || !project.latitude) return 9999;

    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(project.latitude - this.currentUser.locationLat);
    const dLon = this.toRad(project.longitude - (this.currentUser.locationLng || 0));
    const lat1 = this.toRad(this.currentUser.locationLat);
    const lat2 = this.toRad(project.latitude);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }

  toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  filterByLocation() {
    this.filterNearby = !this.filterNearby;
  }

  isEnrolled(projectId: number): boolean {
    return this.enrolledProjectIds.has(projectId);
  }

  enrollInProject(project: Project) {
    if (!this.currentUser?.id || !project.id || this.isEnrolled(project.id)) return;

    const projectId = project.id;
    const pointsToAdd = project.rewardPoints || 0;

    // Save previous state for rollback
    const prevPoints = this.currentUser.rewardPoints || 0;
    const prevEnrollments = [...this.enrollments];
    const prevProjectIds = new Set(this.enrolledProjectIds);

    // OPTIMISTIC UPDATE: Update UI immediately
    this.enrolledProjectIds.add(projectId);
    this.enrollments.push({
      projectId: projectId,
      memberId: this.currentUser.id,
      pointsEarned: pointsToAdd,
      enrolledAt: new Date().toISOString()
    });

    // Update user points in the global state immediately
    this.api.updateUser({ rewardPoints: prevPoints + pointsToAdd });

    // Backend call
    this.api.enrollInProject(projectId, this.currentUser.id).subscribe({
      next: (actualEnrollment) => {
        // Optionally update the mock enrollment with real DB data
        const idx = this.enrollments.findIndex(e => e.projectId === projectId);
        if (idx !== -1) {
          this.enrollments[idx] = actualEnrollment;
        }
      },
      error: (err) => {
        console.error('Enrollment failed:', err);
        // ROLLBACK: Revert to previous state
        this.enrolledProjectIds = prevProjectIds;
        this.enrollments = prevEnrollments;
        this.api.updateUser({ rewardPoints: prevPoints });

        // Brief alert to user
        alert(err.error || 'Failed to enroll. Please try again.');
      }
    });
  }

  getMapUrl(project: Project): SafeResourceUrl {
    const url = `https://www.openstreetmap.org/export/embed.html?bbox=${project.longitude - 0.01},${project.latitude - 0.01},${project.longitude + 0.01},${project.latitude + 0.01}&layer=mapnik&marker=${project.latitude},${project.longitude}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  logout() {
    this.api.logout();
    this.router.navigate(['/']);
  }
}
