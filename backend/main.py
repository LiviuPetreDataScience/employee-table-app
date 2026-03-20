import sqlite3
from contextlib import contextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

DB_PATH = Path(__file__).parent / "employees.db"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS employees (
                id       INTEGER PRIMARY KEY AUTOINCREMENT,
                name     TEXT    NOT NULL,
                age      INTEGER NOT NULL,
                position TEXT    NOT NULL
            )
            """
        )


init_db()


class EmployeeIn(BaseModel):
    name: str
    age: int
    position: str


class Employee(EmployeeIn):
    id: int


@app.get("/employees", response_model=list[Employee])
def list_employees():
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM employees ORDER BY id").fetchall()
    return [dict(r) for r in rows]


@app.post("/employees", response_model=Employee, status_code=201)
def create_employee(body: EmployeeIn):
    with get_db() as conn:
        cursor = conn.execute(
            "INSERT INTO employees (name, age, position) VALUES (?, ?, ?)",
            (body.name, body.age, body.position),
        )
        row = conn.execute(
            "SELECT * FROM employees WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
    return dict(row)


@app.put("/employees/{employee_id}", response_model=Employee)
def update_employee(employee_id: int, body: EmployeeIn):
    with get_db() as conn:
        affected = conn.execute(
            "UPDATE employees SET name = ?, age = ?, position = ? WHERE id = ?",
            (body.name, body.age, body.position, employee_id),
        ).rowcount
        if affected == 0:
            raise HTTPException(status_code=404, detail="Employee not found")
        row = conn.execute(
            "SELECT * FROM employees WHERE id = ?", (employee_id,)
        ).fetchone()
    return dict(row)


@app.delete("/employees/{employee_id}", status_code=204)
def delete_employee(employee_id: int):
    with get_db() as conn:
        affected = conn.execute(
            "DELETE FROM employees WHERE id = ?", (employee_id,)
        ).rowcount
    if affected == 0:
        raise HTTPException(status_code=404, detail="Employee not found")
