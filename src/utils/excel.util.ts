import ExcelJS from "exceljs";

export async function generateLectureAttendanceExcel(
    lecture: any,
    attendance: any[]
) {
    const workbook = new ExcelJS.Workbook();

    const worksheet =
        workbook.addWorksheet("Attendance");

    // =========================
    // TITLE
    // =========================

    worksheet.mergeCells("A1:H1");

    worksheet.getCell("A1").value =
        "MyHaajri - Lecture Attendance Report";

    worksheet.getCell("A1").font = {
        bold: true,
        size: 16
    };

    worksheet.getCell("A1").alignment = {
        horizontal: "center"
    };

    // =========================
    // LECTURE INFORMATION
    // =========================

    worksheet.getCell("A3").value = "Subject";
    worksheet.getCell("B3").value =
        lecture.subject_name;

    worksheet.getCell("A4").value = "Subject Code";
    worksheet.getCell("B4").value =
        lecture.subject_code;

    worksheet.getCell("A5").value = "Department";
    worksheet.getCell("B5").value =
        lecture.department_name;

    worksheet.getCell("A6").value = "Semester";
    worksheet.getCell("B6").value =
        lecture.semester;

    worksheet.getCell("A7").value = "Section";
    worksheet.getCell("B7").value =
        lecture.section;

    worksheet.getCell("A8").value = "Start Time";
    worksheet.getCell("B8").value =
        lecture.start_time;

    worksheet.getCell("A9").value = "End Time";
    worksheet.getCell("B9").value =
        lecture.end_time;

    worksheet.getCell("A10").value = "Status";
    worksheet.getCell("B10").value =
        lecture.status;

    // =========================
    // TABLE
    // =========================

    const headerRow = 12;

    worksheet.getRow(headerRow).values = [
        "Enrollment Number",
        "Student Name",
        "Email",
        "Semester",
        "Section",
        "Status",
        "Marked At",
        "Distance"
    ];

    worksheet.getRow(headerRow).font = {
        bold: true
    };

    // =========================
    // STUDENTS
    // =========================

    attendance.forEach((student) => {

        worksheet.addRow([
            student.enrollment_number,
            student.student_name,
            student.email,
            student.semester,
            student.section,
            student.status,
            student.marked_at || "-",
            student.distance !== null &&
            student.distance !== undefined
                ? `${Number(student.distance).toFixed(2)} m`
                : "-"
        ]);

    });

    // =========================
    // COLUMN WIDTH
    // =========================

    worksheet.columns = [
        { width: 20 },
        { width: 25 },
        { width: 32 },
        { width: 12 },
        { width: 12 },
        { width: 15 },
        { width: 25 },
        { width: 15 }
    ];

    // =========================
    // FILTER
    // =========================

    worksheet.autoFilter = {
        from: `A${headerRow}`,
        to: `H${headerRow + attendance.length}`
    };

    return workbook;
}