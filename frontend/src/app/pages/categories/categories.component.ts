import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { ConfirmComponent } from 'src/app/confirm/confirm.component';
import { Category } from 'src/models/category';
import { ApiService } from 'src/services/api.service';
import { CategoryFormComponent } from '../categories-form/categories-form.component';
import { AuthService } from 'src/app/auth/auth.service';

@Component({
  selector: 'app-categories',
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.css']
})
export class CategoriesComponent implements OnInit, AfterViewInit {

  displayedColumns: string[] = ['id', 'name'];
  isAdmin = false;
      dataSource: MatTableDataSource<Category> = new MatTableDataSource();
    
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
    
      applyFilter(category: Event) {
        const filterValue = (category.target as HTMLInputElement).value;
        this.dataSource.filter = filterValue.trim().toLowerCase();
    
        if (this.dataSource.paginator) {
          this.dataSource.paginator.firstPage();
        }
      }
    
      ngOnInit(): void {
        this.isAdmin = this.auth.isAdmin();
        if (this.isAdmin) {
          this.displayedColumns = ['id', 'name', 'actions'];
        }
        this.fetchAll();
      }
    
      fetchAll() {
        //appeler le service et attendre la reponse
        this.apiService.getCategories().subscribe((data) => {
          this.dataSource.data = data;
        });
      }
    
      deleteCategory(id: string) {
        if (!this.isAdmin) {
          return;
        }
    
        // lancer la boite de dialogue de confirmation
        let x = this.dialog.open(ConfirmComponent)
    
        // attendre la reponse de la boite de dialogue
        x.afterClosed().subscribe((result) => {
          if (result) {
            // si la reponse est positive, alors supprimer l'evenement
            this.apiService.deleteCategory(id).subscribe(() => {
              // Remove the deleted category from the dataSource array
              // this.dataSource = this.dataSource.filter(user => user.id !== id);
    
              // Alternatively, you can refresh the category list by calling getCategories again
              this.apiService.getCategories().subscribe((data) => {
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
        let dialogC = this.dialog.open(CategoryFormComponent);
        dialogC.afterClosed().subscribe((res) => {
          if (res) {
            this.apiService.addCategory(res).subscribe(() => {
              this.fetchAll();
            });
          }
        });
      }

      openEdit(id: string) {
        if (!this.isAdmin) {
          return;
        }
        const category = this.dataSource.data.find(c => c.id === id);
        const dialogConfig = new MatDialogConfig();
        dialogConfig.data = category;
        let dialogC = this.dialog.open(CategoryFormComponent, dialogConfig);
        dialogC.afterClosed().subscribe((res) => {
          if (res) {
            this.apiService.editCategory(res).subscribe(() => {
              this.fetchAll();
            });
          }
        });
      }

}
