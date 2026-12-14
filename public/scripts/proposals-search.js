/**
 * -------------------------------------------------------------------------
 * manageentities plugin for GLPI
 * Copyright (C) 2017-2026 by the manageentities Development Team.
 *
 * https://github.com/InfotelGLPI/manageentities
 * -------------------------------------------------------------------------
 *
 * LICENSE
 *
 * This file is part of manageentities.
 *
 * manageentities is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 3 of the License, or
 * (at your option) any later version.
 *
 * manageentities is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with manageentities. If not, see <http://www.gnu.org/licenses/>.
 * --------------------------------------------------------------------------
 */

// Search in the list of the proposals of the clients management ("Proposals in progress" tab,
// templates/presale/proposals_table.html.twig with the "searchable" option): the text field keeps
// the rows whose name, prospect or status contains every typed word (case and accents ignored),
// the select keeps the rows of a status. A badge carrying data-me-proposal-filter sets the status.
// The tab is loaded through AJAX: the listeners are delegated, so they are a no-op elsewhere.

const normalize = (text) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const filterProposals = (bar) => {
    const table = bar.parentElement?.querySelector('[data-me-proposal-table]');
    if (!table) {
        return;
    }
    const words  = normalize(bar.querySelector('[data-me-proposal-search]')?.value ?? '').split(/\s+/).filter((word) => word !== '');
    const status = bar.querySelector('[data-me-proposal-status]')?.value ?? '';

    let shown = 0;
    for (const row of table.querySelectorAll('[data-me-proposal-row]')) {
        const text    = normalize(row.textContent ?? '');
        const visible = (status === '' || row.dataset.status === status) && words.every((word) => text.includes(word));
        row.hidden = !visible;
        shown += visible ? 1 : 0;
    }
    const empty = table.querySelector('[data-me-proposal-empty]');
    if (empty) {
        empty.hidden = shown > 0;
    }
};

const handle = (event) => {
    const field = event.target.closest?.('[data-me-proposal-search], [data-me-proposal-status]');
    const bar   = field?.closest('[data-me-proposal-search-bar]');
    if (bar) {
        filterProposals(bar);
    }
};
document.addEventListener('input', handle);
document.addEventListener('change', handle);

document.addEventListener('click', (event) => {
    const badge = event.target.closest?.('[data-me-proposal-filter]');
    if (!badge) {
        return;
    }
    // The badge is a card itself: the card of the tab is the one around its row of badges
    const bar    = badge.parentElement?.closest('.card')?.querySelector('[data-me-proposal-search-bar]');
    const select = bar?.querySelector('[data-me-proposal-status]');
    if (!select) {
        return;
    }
    // A second click on the badge of the selected status shows every status again (a status
    // without row in the list has no option: the select falls back to every status)
    const status = badge.dataset.meProposalFilter;
    select.value = select.value === status ? '' : status;
    filterProposals(bar);
    bar.scrollIntoView({behavior: 'smooth', block: 'nearest'});
});
