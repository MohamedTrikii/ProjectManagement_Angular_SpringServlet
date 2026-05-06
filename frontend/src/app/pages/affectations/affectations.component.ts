import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { Affectation } from '../../../models/affectation';
import { User } from '../../../models/user';
import { Project } from '../../../models/project';
import { ApiService } from 'src/services/api.service';
import { MatTableDataSource } from '@angular/material/table';
import { forkJoin } from 'rxjs';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { ConfirmComponent } from 'src/app/confirm/confirm.component';
import { AssignmentFormComponent } from '../affectation-form/affectation-form.component';
import { AuthService } from 'src/app/auth/auth.service';

@Component({
  selector: 'app-affectations',
  templateUrl: './affectations.component.html',
  styleUrls: ['./affectations.component.css']
})
export class AffectationsComponent implements OnInit, AfterViewInit {

  displayedColumns: string[] = ['id', 'userId', 'projectId', 'start', 'end'];
  isAdmin = false;
  users: User[] = [];
  projects: Project[] = [];

  dataSource: MatTableDataSource<Affectation> = new MatTableDataSource();
    
      @ViewChild(MatPaginator) paginator!: MatPaginator;
      @ViewChild(MatSort) sort!: MatSort;
    
      constructor(
        private readonly apiService: ApiService,
        private readonly dialog: MatDialog,
        private readonly auth: AuthService
      ) { }
    
    
      ngAfterViewInit() {
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      }
    
      applyFilter(assignment: Event) {
        const filterValue = (assignment.target as HTMLInputElement).value;
        this.dataSource.filter = filterValue.trim().toLowerCase();
    
        if (this.dataSource.paginator) {
          this.dataSource.paginator.firstPage();
        }
      }
    
      ngOnInit(): void {
        this.isAdmin = this.auth.isAdmin();
        if (this.isAdmin) {
          this.displayedColumns = ['id', 'userId', 'projectId', 'start', 'end', 'actions'];
        }
        this.fetchAll();
      }
    
      fetchAll() {
    forkJoin({
      affectations: this.apiService.getAffectations(),
      users: this.apiService.getUsers(),
      projects: this.apiService.getProjects()
    }).subscribe(({ affectations, users, projects }) => {
      this.users = users;
      this.projects = projects;
      this.dataSource.data = affectations.map(a => ({
        ...a,
        userName: this.getUserName(a.userId),
        projectName: this.getProjectName(a.projectId)
      }));
    });
  }

  getUserName(id: string): string {
    const user = this.users.find(u => u.id === id);
    return user ? user.name : id;
  }

  getProjectName(id: string): string {
    const project = this.projects.find(p => p.id === id);
    return project ? project.name : id;
  }
    
      deleteAffectation(id: string) {
        if (!this.isAdmin) {
          return;
        }
    
        // lancer la boite de dialogue de confirmation
        let x = this.dialog.open(ConfirmComponent)
    
        // attendre la reponse de la boite de dialogue
        x.afterClosed().subscribe((result) => {
          if (result) {
            // si la reponse est positive, alors supprimer l'evenement
            this.apiService.deleteAffectation(id).subscribe(() => {
              this.fetchAll();
            });
          }
        });
      }
    
      create() {
        if (!this.isAdmin) {
          return;
        }
        let dialogC = this.dialog.open(AssignmentFormComponent);
        dialogC.afterClosed().subscribe((res) => {
          if (res) {
            this.apiService.addAffectation(res).subscribe(() => {
              this.fetchAll();
            });
          }
        });
      }

      openEdit(id: string) {
        if (!this.isAdmin) {
          return;
        }
        const affectation = this.dataSource.data.find(a => a.id === id);
        const dialogConfig = new MatDialogConfig();
        dialogConfig.data = affectation;
        let dialogC = this.dialog.open(AssignmentFormComponent, dialogConfig);
        dialogC.afterClosed().subscribe((res) => {
          if (res) {
            this.apiService.editAffectation(res).subscribe(() => {
              this.fetchAll();
            });
          }
        });
      }
}