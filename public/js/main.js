(function ($) {
    "use strict";
    
    // Initiate the wowjs
    new WOW().init();
    
    
    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 200) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });
    
    
    // Sticky Navbar
    $(window).scroll(function () {
        if ($(this).scrollTop() > 90) {
            $('.nav-bar').addClass('nav-sticky');
            $('.carousel, .page-header').css("margin-top", "73px");
        } else {
            $('.nav-bar').removeClass('nav-sticky');
            $('.carousel, .page-header').css("margin-top", "0");
        }
    });
    
    
    
    
    
    // jQuery counterUp
    $('[data-toggle="counter-up"]').counterUp({
        delay: 10,
        time: 2000
    });
    
    
    // Modal Video
   
    
    // Portfolio isotope and filter
    var portfolioIsotope = $('.portfolio-container').isotope({
        itemSelector: '.portfolio-item',
        layoutMode: 'fitRows'
    });

    $('#portfolio-flters li').on('click', function () {
        $("#portfolio-flters li").removeClass('filter-active');
        $(this).addClass('filter-active');

        portfolioIsotope.isotope({filter: $(this).data('filter')});
    });
    
})(jQuery);

// Process bar animation on scroll
document.addEventListener("DOMContentLoaded", function () {
    const items = document.querySelectorAll(".process-item");

    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                }
            });
        },
        {
            threshold: 0.2
        }
    );

    items.forEach(item => observer.observe(item));
});



//investment statistics


document.addEventListener("DOMContentLoaded", () => {
    const statsSection = document.querySelector(".investment-stats");
    const statNumbers = document.querySelectorAll(".investment-stats .stat-number");
    let hasAnimated = false;

    function animateStatNumber(statNumber) {
        const target = +statNumber.getAttribute("data-target");
        const prefix = statNumber.getAttribute("data-prefix") || "";
        const suffix = statNumber.getAttribute("data-suffix") || "";
        const speed = 200; // lower = faster

        function updateCount() {
            let current = +statNumber.innerText.replace(/[^0-9]/g, "");
            const increment = Math.ceil(target / speed);
            if (current < target) {
                current = Math.min(current + increment, target);
                statNumber.innerText = `${prefix}${current}${suffix}`;
                setTimeout(updateCount, 20);
            } else {
                statNumber.innerText = `${prefix}${target}${suffix}`;
            }
        }
        updateCount();
    }

    function animateCounters() {
        if (hasAnimated) return;
        hasAnimated = true;
        statNumbers.forEach(animateStatNumber);
    }

    if (statsSection) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounters();
                }
            });
        }, { threshold: 0.4 });
        observer.observe(statsSection);
    }
});

//timeline and pricing

document.addEventListener('DOMContentLoaded', function () {

    const items = document.querySelectorAll(
        '.timeline-step, .pricing-item'
    );

    // Step 1: hide elements AFTER JS loads
    items.forEach(item => {
        item.style.opacity = '0';
    });

    // Step 2: force animation for items already in view
    const reveal = () => {
        items.forEach(item => {
            const rect = item.getBoundingClientRect();
            if (rect.top < window.innerHeight - 80) {
                item.classList.add('active');
                item.style.opacity = '1';
            }
        });
    };

    reveal();

    // Step 3: animate remaining items on scroll
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                entry.target.style.opacity = '1';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    items.forEach(item => observer.observe(item));

    // Pricing accordion
    document.querySelectorAll('.pricing-title').forEach(title => {
        title.addEventListener('click', () => {
            title.parentElement.classList.toggle('open');
        });
    });
items.forEach((item, index) => {
    item.style.transitionDelay = `${index * 0.12}s`;
});

});

