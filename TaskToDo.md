The hook, in useTasks.ts.

- Load the list once on mount with useEffect.
- Add appends the returned row, toggle replaces the matching row with the returned one, and clear finished filters out the done tasks from state.
- Return the tasks and the three actions.
