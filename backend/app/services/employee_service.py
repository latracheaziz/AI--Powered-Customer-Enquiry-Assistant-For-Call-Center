"""
Employee Service — business logic for employee CRUD operations.

Each employee also gets an associated User account (for login).
This means creating an employee always touches two tables: employees + users.
"""

from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.employee import Employee
from app.schemas.employee import EmployeeCreate, EmployeeUpdate
from app.core.security import hash_password
from app.services.user_service import get_user_by_email, create_user


def get_all_employees(db: Session) -> list[Employee]:
    """Return all employee records (no filtering)."""
    return db.query(Employee).all()


def get_employee_by_id(db: Session, employee_id: int) -> Employee:
    """
    Look up a single employee by primary key.
    Raises HTTP 404 if the employee doesn't exist —
    so callers never need to handle a None return value.
    """
    employee = db.query(Employee).filter(Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee with id {employee_id} not found",
        )
    return employee


def create_employee(db: Session, data: EmployeeCreate) -> Employee:
    """
    Create a new employee record and (optionally) a linked User account.

    Two-table write:
      1. employees table  — stores profile info (name, dept, salary, etc.)
      2. users table      — stores login credentials so the employee can sign in

    The 'password' field comes from the request schema but must not be
    stored in the Employee model, so it is popped before building the ORM object.
    """
    # Step 1: Reject duplicate emails in the employees table
    if db.query(Employee).filter(Employee.email == data.email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Employee with email {data.email} already exists",
        )

    # Step 2: Extract password from the schema dict before passing to ORM
    # model_dump() converts the Pydantic model to a plain dict
    employee_dict = data.model_dump()
    raw_password  = employee_dict.pop("password", None)  # remove — not a DB column

    # Step 3: Provision a User account so the employee can log in
    # Only create it if a password was supplied AND no user exists yet for this email
    if raw_password and not get_user_by_email(db, data.email):
        create_user(
            db,
            email=data.email,
            password=raw_password,
            role="user",        # regular employees get the base "user" role
            full_name=data.name,
        )

    # Step 4: Build the Employee model (password stored as bcrypt hash)
    hashed_password = hash_password(raw_password) if raw_password else None
    employee = Employee(**employee_dict, hashed_password=hashed_password)

    db.add(employee)
    db.commit()
    db.refresh(employee)  # reload to get auto-generated id and timestamps
    return employee


def update_employee(db: Session, employee_id: int, data: EmployeeUpdate) -> Employee:
    """
    Apply a partial update to an existing employee.
    Only fields explicitly included in the request body are updated
    (exclude_unset=True skips fields that weren't sent by the client).
    """
    employee = get_employee_by_id(db, employee_id)  # raises 404 if not found

    # Iterate only over fields the client actually sent
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(employee, field, value)

    db.commit()
    db.refresh(employee)
    return employee


def delete_employee(db: Session, employee_id: int) -> Employee:
    """
    Delete an employee by ID.
    Returns the deleted object so the API can echo it back in the response.
    """
    employee = get_employee_by_id(db, employee_id)  # raises 404 if not found
    db.delete(employee)
    db.commit()
    return employee