/* Shared CV animations — formal, restrained, accessible.
   Honors prefers-reduced-motion. Runs reliably whether the script loads before
   or after DOMContentLoaded (readyState guard), and degrades gracefully:
   the `js` class on <html> (set inline in <head>) gates all hidden states, so
   content is always visible even if this script never runs. */
(function () {
    'use strict';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function init() {

        /* 1. Hero name — words slide up */
        var words = document.querySelectorAll('.hero-word');
        if (reduce) {
            words.forEach(function (w) { w.style.transform = 'translateY(0)'; });
        } else {
            setTimeout(function () {
                words.forEach(function (w, i) {
                    w.style.transition = 'transform .8s cubic-bezier(.16,1,.3,1) ' + (i * 0.08) + 's';
                    w.style.transform = 'translateY(0)';
                });
            }, 60);
        }

        /* 3. Scroll reveal for sections */
        var reveals = document.querySelectorAll('.reveal');
        if ('IntersectionObserver' in window && !reduce) {
            var ro = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
                });
            }, { threshold: 0.12 });
            reveals.forEach(function (el) { ro.observe(el); });
        } else {
            reveals.forEach(function (el) { el.classList.add('in'); });
        }

        /* 4. Staggered lists */
        var staggers = document.querySelectorAll('.stagger');
        if ('IntersectionObserver' in window && !reduce) {
            var so = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    if (e.isIntersecting) { e.target.classList.add('in'); so.unobserve(e.target); }
                });
            }, { threshold: 0.2 });
            staggers.forEach(function (el) { so.observe(el); });
        } else {
            staggers.forEach(function (el) { el.classList.add('in'); });
        }

        /* 5. Language meters fill on reveal */
        var bars = document.querySelectorAll('.bar > span[data-w]');
        function fill(el) { el.style.width = el.getAttribute('data-w'); }
        if ('IntersectionObserver' in window && !reduce) {
            var bo = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    if (e.isIntersecting) { fill(e.target); bo.unobserve(e.target); }
                });
            }, { threshold: 0.4 });
            bars.forEach(function (el) { bo.observe(el); });
        } else {
            bars.forEach(fill);
        }

        /* 6. Count-up stats (final value is in the markup; animate from 0 with JS) */
        var nums = document.querySelectorAll('.num[data-count]');
        function countUp(el) {
            var target = parseFloat(el.getAttribute('data-count'));
            var suffix = el.getAttribute('data-suffix') || '';
            if (reduce) { el.textContent = target + suffix; return; }
            var dur = 1100, steps = 38, cur = 0, inc = target / steps;
            el.textContent = '0' + suffix;
            var t = setInterval(function () {
                cur += inc;
                if (cur >= target) { cur = target; clearInterval(t); }
                el.textContent = (target % 1 === 0 ? Math.round(cur) : cur.toFixed(1)) + suffix;
            }, dur / steps);
        }
        if ('IntersectionObserver' in window && !reduce) {
            var no = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    if (e.isIntersecting) { countUp(e.target); no.unobserve(e.target); }
                });
            }, { threshold: 0.6 });
            nums.forEach(function (el) { no.observe(el); });
        } else {
            nums.forEach(countUp); // no IO or reduced-motion: set final value immediately
        }

        /* Printing (Ctrl+P or the button below) can happen before a stat ever
           scrolled into view, so its IntersectionObserver never fired and it
           would print as "0". Force every counter to its final value first. */
        window.addEventListener('beforeprint', function () {
            nums.forEach(function (el) {
                el.textContent = (el.getAttribute('data-count') || '0') + (el.getAttribute('data-suffix') || '');
            });
        });

        /* 7. Print button */
        document.querySelectorAll('.btn-print, [data-print]').forEach(function (b) {
            b.addEventListener('click', function (ev) { ev.preventDefault(); window.print(); });
        });

        /* 8. Language toggle (PL/EN) — swaps innerHTML for elements carrying data-en/data-pl */
        var langBtn = document.querySelector('.btn-lang');
        if (langBtn) {
            langBtn.addEventListener('click', function () {
                var target = (document.documentElement.lang === 'en') ? 'pl' : 'en';
                var src = (target === 'en') ? 'pl' : 'en';
                document.querySelectorAll('[data-en], [data-pl]').forEach(function (el) {
                    if (el.dataset[target] === undefined) return;
                    if (el.dataset[src] === undefined) el.dataset[src] = el.innerHTML;
                    el.innerHTML = el.dataset[target];
                });
                document.documentElement.lang = target;
                var code = langBtn.querySelector('.lang-code');
                if (code) code.textContent = (target === 'en') ? 'PL' : 'EN';
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
