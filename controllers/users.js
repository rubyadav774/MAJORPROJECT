const User = require('../Model/user');

const renderSignupForm = (req, res) => {
    res.render('users/signup.ejs');
};

const signup = async (req, res, next) => {
    try {
        let { username, email, password } = req.body;
        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);
        console.log(registeredUser);
        req.login(registeredUser, function (err) {
            if (err) {
                return next(err);
            }
            req.flash('success', 'Welcome to Wanderlust');
            res.redirect('/listings');
        });
    } catch (e) {
        req.flash('error', e.message);
        res.redirect('/signup');
    }
};

const renderLoginForm = (req, res) => {
    res.render('users/login.ejs');
};

const login = (req, res) => {
    req.flash('success', 'Welcome back to Wanderlust.');
    let redirectUrl = res.locals.redirectUrl || '/listings';
    res.redirect(redirectUrl);
};

const logout = (req, res, next) => {
    req.logout(function (err) {
        if (err) {
            return next(err);
        }
        req.flash('success', 'Logged out successfully.');
        res.redirect('/listings');
    });
};

module.exports = {
    renderSignupForm,
    signup,
    renderLoginForm,
    login,
    logout,
};