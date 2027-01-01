# Add a news item or event

Use this procedure for a temporary announcement. Use [Add a meeting](add-meeting.md) to put an occurrence on the calendar.

> [!NOTE]
> **Proposed change — Content organization**
>
> Announcements and event pages would share a folder for each year under `content/announcements/YYYY/`.
>
> [Review the proposed folder structure](organize-announcements.md). Until the change is implemented, follow the current procedure below.

## Before you start

Confirm the text, dates and any image permissions with the organizer. For flyers, banners and social previews, [prepare and add images](add-images.md) before putting them in the repository. **Anyone with the direct link can read a deployed post before or after its promotion dates.**

## Procedure

1. [Start an editing branch](README.md#before-you-edit). Create a Markdown file in `content/pages/`. Choose a short, descriptive filename using lowercase letters, numbers and hyphens, such as `spring-update-2027.md`.
2. Keep `Template: post` and `Post: true`. Choose a unique [slug](README.md#slug) and supply your own title, dates, description, summary and text. Leave one blank line between the [metadata](README.md#metadata) and the body.

For example:

```markdown
Title: Spring volunteer update
Slug: spring-update-2027
Template: post
Post: true
Publish_on: 2027-03-01
Hide_on: 2027-04-01
Description: How to volunteer at 518 this spring.
Summary: Find a volunteer role and contact the team.

Read about [ways to volunteer](../volunteer/) at 518.
```

3. Pick dates in Ithaca time. This example appears March 1 through March 31. The first hidden day is April 1. Both dates are required.
4. For an event, add the event details **above the blank line**. Omit unused fields. Include the cost, access details and registration instructions in the body. Add an [event flyer](add-images.md) if available.

For example:

```text
Event_date: 2027-03-20
Event_time: 2:00 PM – 4:00 PM
Event_location: 518 West Seneca Street, Ithaca
Event_location_url: visit/
```

`Event_location_url` is optional. In this example, `visit/` makes the address in `Event_location` a link to [Visit 518](https://ithacacommunityrecovery.org/visit/) for directions, parking and room locations. Use a site path without a leading slash. Omit `Event_location_url` to show the address as plain text.

5. For a homepage feature, add `Featured: true`. Otherwise, the three newest active nonfeatured items appear below the homepage introduction. Event dates do not control promotion.

## Verify and troubleshoot

[Preview](preview-changes.md) the direct URL, such as `/spring-update-2027/`, and check the title, dates and links. Check `/news/` and the homepage during the promotion window. For a future post, expect a notice on its direct page. To test an active listing locally, temporarily include today in the window and restore the intended dates before committing.

If the build fails, check the date format and that `Hide_on` follows `Publish_on`. If a live listing is late, check the [scheduled deployment](publish-changes.md#daily-updates). Visibility changes take effect after a successful build and deployment.

See [post options](../POSTS.md) and [announcement requirements](../requirements/announcements.md).
