// Test of NoteEditor. No test runner is configured yet (needs vitest or jest, @testing-library/react, jest-dom; setup file: testSetup.js).
import { render, screen } from "@testing-library/react";
import NoteEditor from "./NoteEditor.jsx";

describe("NoteEditor", () => {
    test("zeigt Hinweis wenn keine Note ausgewählt ist", () => {
        render(
            <NoteEditor
                note={null}
                refreshNotes={() => {}}
            />
        );

        expect(
            screen.getByText(/select a note/i)
        ).toBeInTheDocument();
    });

    test("Editor ist standardmässig im Read-Only-Modus", () => {
        render(
            <NoteEditor
                note={{ id: 1, title: "Test", content: "Hallo" }}
                refreshNotes={() => {}}
            />
        );

        const textarea = screen.getByRole("textbox");
        expect(textarea).toBeDisabled();
    });
});
