# Project Name

### Jadwal

## Overview

### A school timetable app built around a live map of the school. Rooms with a lesson right now pulse red and duty areas pulse blue, so anyone can see what is happening in the school at a glance. The admin manages floors, rooms, subjects, staff, time sheets, classes, timetables, duties, absences and covers, and can email teachers their timetable and their covers.

### Backend repo: [jadwal-backend](https://github.com/mohdmonemwork-hue/jadwal-backend)

## Screenshots

![Homepage](screenshot.png)

## Technologies Used

### -React, Vite, React Router, Axios, SVG, JavaScript, CSS

## Getting Started

1. Create .env and add
   VITE_BACK_END_SERVER_URL=http://localhost:3000
2. npm i
3. npm run dev

## User Stories

1. As a user, I want to see a live map of the school with every floor and room
2. As a user, I want to see which rooms have a lesson right now on the map
3. As a user, I want to hover over a room to see the class, subject and teacher in it
4. As a user, I want to see which areas have a duty during the break and which teachers are on it
5. As a user, I want to sign in as the admin to manage the school
6. As a user, I want to draw, move, resize, rotate and delete rooms on each floor
7. As a user, I want to add, edit and delete floors
8. As a user, I want to add, edit and delete subjects
9. As a user, I want to add staff with the subjects they teach
10. As a user, I want to create time sheets with their periods, breaks and homeroom times
11. As a user, I want to create classes with a home room, a homeroom teacher and a time sheet
12. As a user, I want to build each class's weekly timetable and only see teachers and rooms that are free
13. As a user, I want to see each teacher's timetable and duties on their page
14. As a user, I want to mark a teacher absent today and pick a free substitute for each of their lessons
15. As a user, I want to email teachers their timetable and their covers

## Database Design

![Project ERD](JadwalERD.png)

## Pages

### Public

| Route                  | Page            | Description                                                     |
| ---------------------- | --------------- | --------------------------------------------------------------- |
| `/`                    | Homepage        | Live map with floors, pulsing rooms and the hover box           |
| `/sign-in`             | Sign In         | Admin sign in                                                   |
| `/subjects`            | Subject List    | List of subjects (add form for the admin)                       |
| `/subjects/:subjectId` | Subject Details | One subject (edit and delete for the admin)                     |
| `/staff`               | Staff List      | List of staff (add form and Email all timetables for the admin) |
| `/staff/:staffId`      | Staff Details   | Teacher's subjects, homeroom, timetable and duties              |
| `/duties`              | Duty List       | Duties by day and break (add, edit and delete for the admin)    |

### Admin only

| Route                              | Page               | Description                                                    |
| ---------------------------------- | ------------------ | -------------------------------------------------------------- |
| `/settings`                        | Settings           | Building width and height                                      |
| `/timesheets`                      | Time Sheet List    | List and add time sheets                                       |
| `/timesheets/:timeSheetId`         | Time Sheet Details | One time sheet with its periods table                          |
| `/timesheets/:timeSheetId/periods` | Periods            | Add, edit and delete periods, breaks and homeroom              |
| `/classes`                         | Class List         | Classes with their home room and homeroom teacher              |
| `/classes/:classId`                | Class Details      | Class info and its weekly timetable                            |
| `/classes/:classId/sessions`       | Manage Timetable   | Add, edit and delete lessons with free teachers and rooms only |
| `/absences`                        | Absences           | Today's absences, covers and cover emails                      |

## Features

1. **Live school map** — floors and rooms drawn as rectangles, squares, circles and L-shapes, with rooms pulsing red during a lesson and blue during a duty, updating every minute.
2. **Map editor** — the admin adds, moves, resizes, rotates and deletes rooms and floors, and saves everything with one Save button.
3. **Full CRUD pages** — for subjects, staff, time sheets, periods, classes, lessons, duties and absences.
4. **Smart forms** — busy teachers and rooms are shown at the end of the list with the reason (e.g. "AT 3B") and can't be picked.
5. **Shared Timetable component** — the same weekly table on Manage Timetable, Class Details and Staff Details.
6. **Covers everywhere** — a covered lesson shows "Teacher (absent) → Substitute" in the tables and "cover for" on the map.
7. **Emails** — send a cover email, one teacher's timetable, or all timetables with one click.
8. **Admin only editing** — edit buttons and admin pages only show when the admin is signed in.

## Future Enhancements

1. Trips that remove a class or teacher from their lessons for the day.
2. Auto-generate the timetable from the subjects each year needs.
3. Terms and academic years.
4. Clubs.
5. Ramadan and short Thursday time sheets.
6. Free room finder.
7. Find a teacher on the map.
8. Send emails through the school's Microsoft 365.
9. Import staff and timetables from a CSV file.
