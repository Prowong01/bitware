<script lang="ts">
    import { page } from '$app/state';
	import { redirect } from '@sveltejs/kit';
    

	if (page.status === 404) {
        redirect(302, '/');
    }
</script>