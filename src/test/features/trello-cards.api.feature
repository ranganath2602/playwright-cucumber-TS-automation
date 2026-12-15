@crud
Feature: Trello Card Management

  Scenario: Create a new card in a list
    Given an existing Trello list is available
    When I create a card named "Update the Test Suite" in the list
    Then the card "Update the Test Suite" should be created successfully

  Scenario: Retrieve an existing card
    Given a card named "Update the Test Suite" exists in the list
    When I retrieve the card details
    Then the retrieved card should have the name "Update the Test Suite"

  Scenario: Rename an existing card
    Given a card named "Update the Test Suite" exists in the list
    When I rename the card to "Refactor the test cases"
    Then the card should be renamed to "Refactor the test cases"

  Scenario: Delete an existing card
    Given a card named "Refactor the test cases" exists in the list
    When I delete the card
    Then the card should no longer exist
