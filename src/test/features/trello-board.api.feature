@crud
Feature: Trello Board Management

  Scenario: Create a new board
    Given I am authorized to manage Trello boards
    When I create a board named "trello-qa-board"
    Then the board "trello-qa-board" should be created successfully

  Scenario: Rename an existing board
    Given a Trello board named "trello-qa-board1" exists
    When I rename the board to "playwright-auto-qa-board"
    Then the board should be renamed to "playwright-auto-qa-board"

  Scenario: Delete an existing board
    Given a Trello board named "trello-qa-board2" exists
    When I delete the board
    Then the board should no longer exist
