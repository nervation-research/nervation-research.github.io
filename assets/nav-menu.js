/* Research drop-down. Hover and keyboard focus are handled by nav-menu.css;
   this adds what CSS cannot do on a touch screen: there is no hover, so the
   first tap on "Research" opens the menu and the second tap follows the link.
   It also keeps aria-expanded in step and closes the menu on Escape or when
   the pointer or focus leaves it. */
(function () {
  'use strict';

  var groups = Array.prototype.slice.call(document.querySelectorAll('.nav-group'));

  function setOpen(group, open) {
    group.classList.toggle('open', open);
    var trigger = group.querySelector('.nav-trigger');
    if (trigger) trigger.setAttribute('aria-expanded', String(open));
  }

  groups.forEach(function (group) {
    var trigger = group.querySelector('.nav-trigger');
    if (!trigger) return;
    var pointerType = 'mouse';

    group.addEventListener('pointerdown', function (event) {
      pointerType = event.pointerType || 'mouse';
    });

    trigger.addEventListener('click', function (event) {
      var tap = pointerType === 'touch' || pointerType === 'pen';
      if (tap && !group.classList.contains('open')) {
        event.preventDefault();
        setOpen(group, true);
      }
    });

    group.addEventListener('focusout', function (event) {
      if (!group.contains(event.relatedTarget)) setOpen(group, false);
    });

    group.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      setOpen(group, false);
      trigger.focus();
    });
  });

  document.addEventListener('pointerdown', function (event) {
    groups.forEach(function (group) {
      if (!group.contains(event.target)) setOpen(group, false);
    });
  });
})();
