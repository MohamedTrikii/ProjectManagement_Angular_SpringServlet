import { Component, OnInit } from '@angular/core';
import { ChartConfiguration, ChartData } from 'chart.js';
import { Category } from 'src/models/category';
import { User } from 'src/models/user';
import { Project } from 'src/models/project';
import { Affectation } from 'src/models/affectation';
import { ApiService } from 'src/services/api.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  constructor(private readonly apiService: ApiService) {}

  categories: Category[] = [];
  users: User[] = [];
  projects: Project[] = [];
  affectations: Affectation[] = [];

  employeeCount = 0;
  categoryCount = 0;
  projectCount = 0;
  affectationCount = 0;

  readonly MONTHS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
  private readonly noHoverTransitions = { active: { animation: { duration: 0 } } };

  // ── 1. Bar chart : Employés par catégorie ───────────────────────────────
  barChartData: ChartData<'bar'> = { labels: [], datasets: [{ data: [], label: 'Employés', backgroundColor: ['rgba(109,40,217,0.75)','rgba(37,99,235,0.75)','rgba(22,163,74,0.75)','rgba(234,88,12,0.75)','rgba(219,39,119,0.75)','rgba(20,184,166,0.75)'], borderColor: ['#6d28d9','#2563eb','#16a34a','#ea580c','#db2777','#14b8a6'], borderWidth: 2, borderRadius: 6 }] };
  barChartOptions: ChartConfiguration<'bar'>['options'] = { responsive: true, transitions: this.noHoverTransitions, plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } };

  // ── 2. Doughnut chart : Projets par statut ──────────────────────────────
  doughnutChartData: ChartData<'doughnut'> = { labels: [], datasets: [{ data: [], backgroundColor: ['rgba(109,40,217,0.8)','rgba(37,99,235,0.8)','rgba(22,163,74,0.8)','rgba(234,88,12,0.8)','rgba(219,39,119,0.8)'], hoverOffset: 0 }] };
  doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = { responsive: true, transitions: this.noHoverTransitions, plugins: { legend: { position: 'bottom' }, tooltip: { enabled: false } } };

  // ── 3. Line chart : Affectations par mois ───────────────────────────────
  lineChartData: ChartData<'line'> = { labels: this.MONTHS, datasets: [{ data: new Array(12).fill(0), label: 'Affectations démarrées', backgroundColor: 'rgba(109,40,217,0.15)', borderColor: '#7c3aed', pointBackgroundColor: '#7c3aed', pointBorderColor: '#fff', pointHoverBackgroundColor: '#fff', pointHoverBorderColor: '#7c3aed', fill: 'origin', tension: 0.4 }] };
  lineChartOptions: ChartConfiguration<'line'>['options'] = { responsive: true, transitions: this.noHoverTransitions, plugins: { legend: { display: true, position: 'top' }, tooltip: { enabled: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } };

  // ── 4. Pie chart : Répartition des rôles utilisateurs ───────────────────
  pieChartData: ChartData<'pie'> = { labels: [], datasets: [{ data: [], backgroundColor: ['rgba(37,99,235,0.8)','rgba(22,163,74,0.8)','rgba(234,88,12,0.8)','rgba(109,40,217,0.8)'], hoverOffset: 0 }] };
  pieChartOptions: ChartConfiguration<'pie'>['options'] = { responsive: true, transitions: this.noHoverTransitions, plugins: { legend: { position: 'bottom' }, tooltip: { enabled: false } } };

  // ── 5. Polar Area chart : Top 5 projets par affectations ────────────────
  polarAreaChartData: ChartData<'polarArea'> = { labels: [], datasets: [{ data: [], backgroundColor: ['rgba(109,40,217,0.7)','rgba(37,99,235,0.7)','rgba(22,163,74,0.7)','rgba(234,88,12,0.7)','rgba(219,39,119,0.7)'], borderColor: ['#6d28d9','#2563eb','#16a34a','#ea580c','#db2777'] }] };
  polarAreaChartOptions: ChartConfiguration<'polarArea'>['options'] = { responsive: true, transitions: this.noHoverTransitions, plugins: { legend: { position: 'bottom' }, tooltip: { enabled: false } } };

  // ── 6. Radar chart : Profil multi-dimensions par catégorie ──────────────
  radarChartData: ChartData<'radar'> = {
    labels: ['Employés','Projets','Affectations','Catégories','Actifs','Terminés'],
    datasets: [
      { data: [0,0,0,0,0,0], label: 'Labo Stats', backgroundColor: 'rgba(109,40,217,0.2)', borderColor: '#7c3aed', pointBackgroundColor: '#7c3aed', pointBorderColor: '#fff', pointHoverBackgroundColor: '#fff', pointHoverBorderColor: '#7c3aed' }
    ]
  };
  radarChartOptions: ChartConfiguration<'radar'>['options'] = { responsive: true, transitions: this.noHoverTransitions, plugins: { legend: { position: 'top' }, tooltip: { enabled: false } } };

  // ── 7. Bubble chart : Projets (affectations vs index) ───────────────────
  bubbleChartData: ChartData<'bubble'> = {
    datasets: [{
      data: [],
      label: 'Projets',
      backgroundColor: ['rgba(109,40,217,0.6)','rgba(37,99,235,0.6)','rgba(22,163,74,0.6)','rgba(234,88,12,0.6)','rgba(219,39,119,0.6)','rgba(20,184,166,0.6)'],
      borderColor: '#7c3aed',
      hoverBackgroundColor: '#6d28d9'
    }]
  };
  bubbleChartOptions: ChartConfiguration<'bubble'>['options'] = {
    responsive: true,
    transitions: this.noHoverTransitions,
    scales: {
      x: { title: { display: true, text: 'Index Projet' }, min: 0 },
      y: { title: { display: true, text: 'Nb Affectations' }, beginAtZero: true, ticks: { stepSize: 1 } }
    },
    plugins: { legend: { display: false }, tooltip: { enabled: false } }
  };

  // ── 8. Scatter chart : Utilisateurs (catégorie vs rôle) ─────────────────
  scatterChartData: ChartData<'scatter'> = {
    datasets: [{
      data: [],
      label: 'Utilisateurs',
      backgroundColor: 'rgba(37,99,235,0.6)',
      borderColor: '#2563eb',
      pointRadius: 8,
      pointHoverRadius: 8
    }]
  };
  scatterChartOptions: ChartConfiguration<'scatter'>['options'] = {
    responsive: true,
    transitions: this.noHoverTransitions,
    scales: {
      x: { title: { display: true, text: 'Index Catégorie' }, ticks: { stepSize: 1 } },
      y: { title: { display: true, text: 'Index Utilisateur' }, beginAtZero: true, ticks: { stepSize: 1 } }
    },
    plugins: { legend: { display: false }, tooltip: { enabled: false } }
  };

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    forkJoin({
      users: this.apiService.getUsers().pipe(catchError(() => of([]))),
      categories: this.apiService.getCategories().pipe(catchError(() => of([]))),
      projects: this.apiService.getProjects().pipe(catchError(() => of([]))),
      affectations: this.apiService.getAffectations().pipe(catchError(() => of([])))
    }).subscribe(({ users, categories, projects, affectations }) => {

      this.users = users;
      this.categories = categories;
      this.projects = projects;
      this.affectations = affectations;

      this.employeeCount = users.length;
      this.categoryCount = categories.length;
      this.projectCount = projects.length;
      this.affectationCount = affectations.length;

      // 1. Bar : employés par catégorie
      const cats = [...new Set(users.map(u => u.category).filter(Boolean))];
      this.barChartData = { ...this.barChartData, labels: cats, datasets: [{ ...this.barChartData.datasets[0], data: cats.map(c => users.filter(u => u.category === c).length) }] };

      // 2. Doughnut : projets par statut
      const statuses = [...new Set(projects.map(p => p.status).filter(Boolean))];
      this.doughnutChartData = { labels: statuses, datasets: [{ ...this.doughnutChartData.datasets[0], data: statuses.map(s => projects.filter(p => p.status === s).length) }] };

      // 3. Line : affectations par mois
      const monthlyCounts = new Array(12).fill(0);
      affectations.forEach(a => {
        if (a.start) { const m = new Date(a.start).getMonth(); if (!Number.isNaN(m)) monthlyCounts[m]++; }
      });
      this.lineChartData = { ...this.lineChartData, datasets: [{ ...this.lineChartData.datasets[0], data: monthlyCounts }] };

      // 4. Pie : répartition des rôles
      const roles = [...new Set(users.map(u => u.role).filter(Boolean))];
      this.pieChartData = { labels: roles, datasets: [{ ...this.pieChartData.datasets[0], data: roles.map(r => users.filter(u => u.role === r).length) }] };

      // 5. Polar Area : top 5 projets par affectations
      const projAff = projects.map(p => ({ name: p.name || p.id || '?', count: affectations.filter(a => a.projectId === p.id).length }))
        .sort((a, b) => b.count - a.count).slice(0, 5);
      this.polarAreaChartData = { labels: projAff.map(p => p.name), datasets: [{ ...this.polarAreaChartData.datasets[0], data: projAff.map(p => p.count) }] };

      // 6. Radar : métriques globales normalisées
      const activeProj = projects.filter(p => p.status?.toLowerCase() === 'active' || p.status?.toLowerCase() === 'actif').length;
      const doneProj = projects.filter(p => p.status?.toLowerCase() === 'completed' || p.status?.toLowerCase() === 'terminé').length;
      const maxVal = Math.max(users.length, projects.length, affectations.length, categories.length, 1);
      const norm = (v: number) => Math.round((v / maxVal) * 100);
      this.radarChartData = { ...this.radarChartData, datasets: [{ ...this.radarChartData.datasets[0], data: [norm(users.length), norm(projects.length), norm(affectations.length), norm(categories.length), norm(activeProj), norm(doneProj)] }] };

      // 7. Bubble : projets (x=index, y=nb affectations, r=taille relative)
      const bubbleData = projects.slice(0, 10).map((p, i) => {
        const count = affectations.filter(a => a.projectId === p.id).length;
        return { x: i + 1, y: count, r: Math.max(5, count * 4 + 5) };
      });
      this.bubbleChartData = { datasets: [{ ...this.bubbleChartData.datasets[0], data: bubbleData }] };

      // 8. Scatter : utilisateurs (x=index catégorie, y=index user)
      const catIndex = cats.reduce((acc, c, i) => ({ ...acc, [c]: i + 1 }), {} as Record<string, number>);
      this.scatterChartData = { datasets: [{ ...this.scatterChartData.datasets[0], data: users.slice(0, 30).map((u, i) => ({ x: catIndex[u.category] ?? 0, y: i + 1 })) }] };
    });
  }
}
