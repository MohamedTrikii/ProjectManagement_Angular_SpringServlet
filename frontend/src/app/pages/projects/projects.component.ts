import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { Project } from '../../../models/project';
import { ApiService } from 'src/services/api.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { ConfirmComponent } from 'src/app/confirm/confirm.component';
import { ProjectFormComponent } from '../project-form/project-form.component';
import { AuthService } from 'src/app/auth/auth.service';

@Component({
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.css']
})
export class ProjectsComponent implements OnInit, AfterViewInit {

  displayedColumns: string[] = ['id', 'name', 'description', 'status'];
  isAdmin = false;
    dataSource: MatTableDataSource<Project> = new MatTableDataSource();
  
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
  
    applyFilter(project: Event) {
      const filterValue = (project.target as HTMLInputElement).value;
      this.dataSource.filter = filterValue.trim().toLowerCase();
  
      if (this.dataSource.paginator) {
        this.dataSource.paginator.firstPage();
      }
    }
  
    ngOnInit(): void {
      this.isAdmin = this.auth.isAdmin();
      if (this.isAdmin) {
        this.displayedColumns = ['id', 'name', 'description', 'status', 'actions'];
      }
      this.fetchAll();
    }
  
    fetchAll() {
      //appeler le service et attendre la reponse
      this.apiService.getProjects().subscribe((data) => {
        this.dataSource.data = data;
      });
    }
  
    deleteProject(id: string) {
      if (!this.isAdmin) {
        return;
      }
  
      // lancer la boite de dialogue de confirmation
      let x = this.dialog.open(ConfirmComponent)
  
      // attendre la reponse de la boite de dialogue
      x.afterClosed().subscribe((result) => {
        if (result) {
          // si la reponse est positive, alors supprimer l'evenement
          this.apiService.deleteProject(id).subscribe(() => {
            // Remove the deleted project from the dataSource array
            // this.dataSource = this.dataSource.filter(user => user.id !== id);
  
            // Alternatively, you can refresh the project list by calling getProjects again
            this.apiService.getProjects().subscribe((data) => {
              this.dataSource.data = data;
            });
          });
        }
      });
    }
  
    create() {
      if (!this.isAdmin) {
        return;
      }
      let dialogC = this.dialog.open(ProjectFormComponent);
      dialogC.afterClosed().subscribe((res) => {
        if (res) {
          this.apiService.addProject(res).subscribe(() => {
            this.fetchAll();
          });
        }
      });
    }

    openEdit(id: string) {
      if (!this.isAdmin) {
        return;
      }
      const project = this.dataSource.data.find(p => p.id === id);
      const dialogConfig = new MatDialogConfig();
      dialogConfig.data = project;
      let dialogC = this.dialog.open(ProjectFormComponent, dialogConfig);
      dialogC.afterClosed().subscribe((res) => {
        if (res) {
          this.apiService.editProject(res).subscribe(() => {
            this.fetchAll();
          });
        }
      });
    }
}