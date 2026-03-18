import { Component, OnInit, TemplateRef, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbModal, NgbModalModule, NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

export interface Employee {
  id: number;
  name: string;
  position: string;
  department: string;
  email: string;
  phone: string;
}

const STORAGE_KEY = 'company_employees';
const DEFAULT_EMPLOYEES: Employee[] = [
  { id: 1, name: 'Alice Johnson', position: 'Software Engineer', department: 'IT', email: 'alice.johnson@example.com', phone: '123-456-7890' },
  { id: 2, name: 'Bob Smith', position: 'Project Manager', department: 'IT', email: 'bob.smith@example.com', phone: '123-456-7891' },
  { id: 3, name: 'Charlie Brown', position: 'Designer', department: 'Marketing', email: 'charlie.brown@example.com', phone: '123-456-7892' }
];


@Component({
  selector: 'app-employee-table',
  standalone: true,
  imports: [CommonModule, FormsModule, NgbModalModule],
  templateUrl: './employee-table.component.html',
  styleUrl: './employee-table.component.css'
})
export class EmployeeTableComponent implements OnInit {
  employees: Employee[] = [];
  newEmployee: Partial<Employee> = {};
  editingEmployee: Employee = { id: 0, name: '', position: '', department: '', email: '', phone: '' };


  constructor(
    private modalService: NgbModal,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
   if (isPlatformBrowser(this.platformId)) {
     const savedEmployees = localStorage.getItem(STORAGE_KEY);
        if (savedEmployees) {
        this.employees = JSON.parse(savedEmployees);
        }
        else{
            this.employees = DEFAULT_EMPLOYEES;
        }
        this.updateLocalStorage();
    }
  }

  updateLocalStorage(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.employees));
  }


  openAddModal(content: TemplateRef<unknown>): void {
    this.newEmployee = { name: '', position: '', department: '', email: '', phone: '' };
    this.modalService.open(content, { centered: true });
  }

  openEditModal(content: TemplateRef<unknown>, employee: Employee): void {
    this.editingEmployee = { ...employee };
    this.modalService.open(content, { centered: true });
  }

  addEmployee(modal: NgbActiveModal): void {
    const maxId = this.employees.length > 0 ? Math.max(...this.employees.map(e => e.id)) : 0;
    this.employees = [...this.employees, { ...(this.newEmployee as Employee), id: maxId + 1 }];
    this.updateLocalStorage();
    modal.close();
  }

  saveEdit(modal: NgbActiveModal): void {
    this.employees = this.employees.map(e =>
      e.id === this.editingEmployee.id ? { ...this.editingEmployee } : e
    );
    this.updateLocalStorage();
    modal.close();
  }

  isValidEmployee(employee: Partial<Employee>): boolean {
    return !!employee.name && !!employee.position && !!employee.department && !!employee.email && !!employee.phone;
  }

  deleteEmployee(id: number): void {
    this.employees = this.employees.filter(e => e.id !== id);
    this.updateLocalStorage();
  }
}
