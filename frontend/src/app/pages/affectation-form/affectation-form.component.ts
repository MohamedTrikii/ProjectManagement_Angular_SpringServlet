import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { User } from 'src/models/user';
import { Project } from 'src/models/project';
import { ApiService } from 'src/services/api.service';

/**
 * Composant formulaire pour créer/modifier une affectation (employé <-> projet).
 * Charge la liste des utilisateurs et projets pour les selects.
 */
@Component({
  selector: 'app-affectation-form',
  templateUrl: './affectation-form.component.html',
  styleUrls: ['./affectation-form.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AssignmentFormComponent implements OnInit {
  assignmentForm: FormGroup;

  // Listes pour les selects du formulaire
  users: User[] = [];
  projects: Project[] = [];

  constructor(
    private readonly fb: FormBuilder,
    public dialogRef: MatDialogRef<AssignmentFormComponent>,
    private readonly apiService: ApiService,
    private readonly cdr: ChangeDetectorRef,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    // Convertir les dates string en objets Date pour le datepicker
    const startDate = data?.start ? new Date(data.start) : null;
    const endDate = data?.end ? new Date(data.end) : null;

    // Initialiser le formulaire avec les données existantes (si modification)
    this.assignmentForm = this.fb.group({
      userId: [data?.userId || '', Validators.required],
      projectId: [data?.projectId || '', Validators.required],
      start: [startDate, Validators.required],
      end: [endDate, Validators.required]
    });
  }

  ngOnInit(): void {
    // Charger les utilisateurs et projets pour les menus déroulants
    this.apiService.getUsers().subscribe(users => {
      this.users = users;
      this.cdr.markForCheck();
    });
    this.apiService.getProjects().subscribe(projects => {
      this.projects = projects;
      this.cdr.markForCheck();
    });
  }

  /** Formater une Date en string ISO (yyyy-MM-dd) pour le backend */
  private toIsoDate(date: Date | null): string {
    if (!date) return '';
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  }

  /** Soumettre le formulaire et fermer le dialog */
  onSubmit() {
    if (this.assignmentForm.valid) {
      const formValue = this.assignmentForm.value;
      const payload = {
        ...(this.data ? { id: this.data.id } : {}),
        userId: formValue.userId,
        projectId: formValue.projectId,
        start: this.toIsoDate(formValue.start),
        end: this.toIsoDate(formValue.end)
      };
      this.dialogRef.close(payload);
    }
  }
}