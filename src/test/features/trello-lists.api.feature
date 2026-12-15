@crud
Feature: Trello List Management

  Scenario: View all lists on a board
    Given an existing Trello board is available
    When I retrieve the lists on the board
    Then the board should return valid lists with identifiers and names

  Scenario: Retrieve a specific list by its identifier
    Given the Trello board has at least one existing list
    When I retrieve the details of that list
    Then the retrieved list details should match the requested list

  Scenario: Create a new list on a board
    Given an existing Trello board is available
    When I create a list named "Waiting Sign-Off" on the board
    Then the list "Waiting Sign-Off" should be created successfully

  Scenario: Rename an existing list
    Given a list named "Waiting Sign-Off" exists on the board
    When I rename the list to "Ready For Review"
    Then the list should be renamed to "Ready For Review"

  Scenario: Archive an existing list
    Given a list named "Ready For Review" exists on the board
    When I archive the list
    Then the list should be marked as archived
