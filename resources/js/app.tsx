import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import Layout from './Layouts/Layout';

void createInertiaApp({
    serverHead: true,
    title: (title, page) => `${title} - ${page.props.name}`,
    layout: () => Layout,

    progress: {
        color: '#F53003',
        showSpinner: true,
    },
});
